//src/app/api/users/[id]/addresses/route.js
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/core/database";

async function authorize(params) {
  const resolvedParams = await params;
  const userId = parseInt(resolvedParams.id, 10);
  if (!Number.isInteger(userId)) {
    return { error: NextResponse.json({ error: "ID invalide" }, { status: 400 }) };
  }

  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return { error: NextResponse.json({ error: "Non autorisé" }, { status: 401 }) };
  }

  const isAdmin = session.user.role === "ADMIN";
  const isOwner = parseInt(session.user.id, 10) === userId;
  if (!isAdmin && !isOwner) {
    return { error: NextResponse.json({ error: "Accès interdit" }, { status: 403 }) };
  }

  return { userId };
}

// POST : Ajouter une adresse
export async function POST(req, { params }) {
  try {
    const auth = await authorize(params);
    if (auth.error) return auth.error;

    const body = await req.json();

    const existingAddresses = await prisma.address.findMany({ where: { userId: auth.userId } });
    const isFirstAddress = existingAddresses.length === 0;

    const newAddress = await prisma.address.create({
      data: {
        street: body.street,
        zipCode: body.postalCode,
        city: body.city,
        country: body.country || "France",
        isDefault: isFirstAddress,
        userId: auth.userId,
      },
    });

    return NextResponse.json(newAddress);
  } catch (error) {
    console.error("Erreur POST address:", error);
    return NextResponse.json({ error: "Erreur création adresse" }, { status: 500 });
  }
}

// DELETE : Supprimer une adresse
export async function DELETE(req, { params }) {
  try {
    const auth = await authorize(params);
    if (auth.error) return auth.error;

    const { searchParams } = new URL(req.url);
    const addressId = parseInt(searchParams.get("addressId"), 10);
    if (!Number.isInteger(addressId)) {
      return NextResponse.json({ error: "addressId invalide" }, { status: 400 });
    }

    const address = await prisma.address.findFirst({
      where: { id: addressId, userId: auth.userId },
    });
    if (!address) {
      return NextResponse.json({ error: "Adresse introuvable" }, { status: 404 });
    }

    await prisma.address.delete({
      where: { id: addressId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Erreur suppression adresse" }, { status: 500 });
  }
}

// PUT : Définir comme adresse par défaut
export async function PUT(req, { params }) {
  try {
    const auth = await authorize(params);
    if (auth.error) return auth.error;

    const { addressId } = await req.json();
    const parsedAddressId = parseInt(addressId, 10);
    if (!Number.isInteger(parsedAddressId)) {
      return NextResponse.json({ error: "addressId invalide" }, { status: 400 });
    }

    const address = await prisma.address.findFirst({
      where: { id: parsedAddressId, userId: auth.userId },
    });
    if (!address) {
      return NextResponse.json({ error: "Adresse introuvable" }, { status: 404 });
    }

    await prisma.address.updateMany({
      where: { userId: auth.userId },
      data: { isDefault: false },
    });

    await prisma.address.update({
      where: { id: parsedAddressId },
      data: { isDefault: true },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Erreur PUT address:", error);
    return NextResponse.json({ error: "Erreur modification adresse" }, { status: 500 });
  }
}
