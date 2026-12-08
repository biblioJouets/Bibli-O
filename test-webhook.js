// Fichier : test-webhook.js
// Script pour simuler le paiement d'un abonnement Bibli'o Jouets

// Fichier : test-webhook.js
async function runTest() {
  const payload = {
    type: "invoice.payment_failed", // ❌ On simule un échec
    // type: "invoice.paid", // ✅ On simule un succès
    data: {
      object: {
        subscription: "sub_1TP1DFBQZJelCBvGvYKT41l6", // ✅ Le bon ID pour la commande 103 !
        customer: "cus_test_123",
        status: "past_due"
      }
    }
  };

  console.log("🚀 Envoi du Webhook simulé à ton API locale...");

  try {
    const response = await fetch("http://localhost:3000/api/webhooks/stripe", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Stripe-Signature": "t=1,v1=bypass" 
      },
      body: JSON.stringify(payload)
    });

    const text = await response.text();
    if (response.ok) {
      console.log("✅ SUCCÈS ! Ton serveur a répondu :", text);
    } else {
      console.log("❌ ERREUR du serveur (Code " + response.status + ") :", text);
    }
  } catch (error) {
    console.error("💥 Impossible de contacter localhost:3000.", error);
  }
}

runTest();