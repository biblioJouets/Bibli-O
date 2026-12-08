/* src/app/paiement/page.js */
'use client';

import { useState, useEffect } from 'react';
import { useCart } from "@/context/CartContext";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldCheck, Truck, Package, MapPin, AlertCircle, Gift } from "lucide-react";
import '@/styles/paiement.css';
import '@/styles/paiement-gift.css';

export default function PaiementPage() {
  const { cart, loading, boxMystereData, isBoxMystereCart, planName, cartTotalDisplay, exchangeContext, refillContext } = useCart();
  const { data: session } = useSession();

  const searchParams = useSearchParams();
  const promoCode = searchParams.get('promo');

  const router = useRouter();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [promoStatus, setPromoStatus] = useState(promoCode ? "loading" : "idle");
  const [promoMessage, setPromoMessage] = useState("");
  const [trackedPromo, setTrackedPromo] = useState(promoCode || "");
  const [giftCredit, setGiftCredit] = useState(0);
  const [postalDelivery, setPostalDelivery] = useState(false);
  const [acceptCgv, setAcceptCgv] = useState(false);
  const [giftError, setGiftError] = useState("");

  useEffect(() => {
    fetch("/api/user/stripe-balance")
      .then((r) => r.json())
      .then((data) => setGiftCredit(data.balance ?? 0))
      .catch(() => setGiftCredit(0));
  }, []);
  const [deliveryMode, setDeliveryMode] = useState("DOMICILE"); 
  const [selectedRelay, setSelectedRelay] = useState(null); 
  const [shipping, setShipping] = useState({
    firstName: "",
    lastName: "",
    address: "",
    city: "",
    zipCode: "",
    phone: ""
  });

  if ((promoCode || "") !== trackedPromo) {
    setTrackedPromo(promoCode || "");
    setPromoStatus(promoCode ? "loading" : "idle");
    setPromoMessage("");
  }

  useEffect(() => {
    const fetchUserData = async () => {
      if (session?.user?.id) {
        try {
          const res = await fetch(`/api/users/${session.user.id}`);
          if (res.ok) {
            const response = await res.json();
            const userData = response.data;
            
            if (userData) {
              const addresses = userData.Addresses || userData.addresses || userData.Address || [];
              const defaultAddress = addresses.find(addr => addr.isDefault) || addresses[0];

              setShipping({
                firstName: userData.firstName || "",
                lastName: userData.lastName || "",
                phone: userData.phone || "",
                address: defaultAddress ? defaultAddress.street : "",
                city: defaultAddress ? defaultAddress.city : "",
                zipCode: defaultAddress ? defaultAddress.zipCode : "",
              });
            }
          }
        } catch (error) {
          console.error("Erreur lors de la récupération des données utilisateur", error);
        }
      }
    };

    fetchUserData();
  }, [session]);

  useEffect(() => {
    if (!promoCode || loading || !cart.items) return undefined;

    let cancelled = false;
    const verify = async () => {
      try {
        const res = await fetch("/api/verify-promo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ promoCode, cartItems: cart.items }),
        });
        const data = await res.json();
        if (cancelled) return;
        if (data.valid) {
          setPromoStatus("success");
          setPromoMessage(data.message);
        } else {
          setPromoStatus("error");
          setPromoMessage(data.message || "Ce code promo n'est plus valide.");
        }
      } catch (err) {
        if (!cancelled) {
          setPromoStatus("error");
          setPromoMessage("Erreur lors de la vérification du code promo.");
        }
      }
    };
    verify();
    return () => { cancelled = true; };
  }, [promoCode, loading, cart.items]);

  const AUTHORIZED_HOME_DELIVERY = {
    "34690": ["FABREGUES", "FABRÈGUES"],
    "34570": ["PIGNAN", "SAUSSAN"]
  };

  const normalizeText = (text) => {
    if (!text) return "";
    return text.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim(); 
  };

  const isEligibleForHome = () => {
    if (deliveryMode !== 'DOMICILE') return true; 
    const zip = shipping.zipCode.trim();
    const city = normalizeText(shipping.city);
    if (!AUTHORIZED_HOME_DELIVERY[zip]) return false;
    const allowedCities = AUTHORIZED_HOME_DELIVERY[zip].map(c => normalizeText(c));
    return allowedCities.some(allowed => city.includes(allowed));
  };
  
  const canSubmit = isEligibleForHome();

  const isGiftCart = Array.isArray(cart.items) && cart.items.length > 0 && cart.items.every((item) => item.intent === 'GIFT_CARD');
  const giftAmount = (cart.items || [])
    .filter((item) => item.intent === 'GIFT_CARD')
    .reduce((sum, item) => sum + (item.customAmount || 0), 0);
  const postalFee = postalDelivery ? 2 : 0;

  const rentalItems = cart.items?.filter((item) => item.intent !== 'PURCHASE' && item.intent !== 'GIFT_CARD') || [];
  const purchaseItems = cart.items?.filter((item) => item.intent === 'PURCHASE') || [];

  const rentalCount = rentalItems.reduce((acc, item) => acc + item.quantity, 0);
  const subscriptionPrice = isBoxMystereCart ? 24.90 : (() => {
    const pricingMap = { 1: 20, 2: 25, 3: 35, 4: 38, 5: 45, 6: 51, 7: 56, 8: 60, 9: 63 };
    return pricingMap[rentalCount] || 0;
  })();

  const purchaseTotal = purchaseItems.reduce((total, item) => {
    const activePrice = item.product.biblioPrice || item.product.price;
    return total + activePrice * item.quantity;
  }, 0);

  // CORRECTION: Logique de calcul avec plafonnement
  const isExistingSubscriber = !!exchangeContext || !!refillContext;
  const rentTotalToday = isExistingSubscriber ? 0 : subscriptionPrice;
  const totalToday = purchaseTotal + rentTotalToday;

  const giftCreditAmount = giftCredit / 100;
  const creditToDeduct = Math.min(giftCreditAmount, rentTotalToday);
  const totalAfterCredit = totalToday - creditToDeduct;

  const loadMondialRelayWidget = () => {
    if (!window.$ || !window.$("#Zone_Widget").length) return;
    window.$("#Zone_Widget").html("");
    window.$("#Zone_Widget").MR_ParcelShopPicker({
      Target: "#Zone_Widget",
      Brand: process.env.NEXT_PUBLIC_MONDIAL_RELAY_BRAND_ID || "BDTEST13",
      Country: "FR",
      AllowedCountries: "FR,BE,LU,NL",
      PostCode: "",
      ColLivMod: "24R",
      NbResults: "7",
      Responsive: true,
      ShowResultsOnMap: true,
      OnParcelShopSelected: (data) => {
        const rawCountry = data.Pays || (typeof data.ID === "string" && /^[A-Z]{2}-/.test(data.ID) ? data.ID.slice(0, 2) : "FR");
        const country = String(rawCountry).toUpperCase();
        setSelectedRelay({
          id: data.ID,
          name: data.Nom,
          address: data.Adresse1,
          zip: data.CP,
          city: data.Ville,
          country,
        });
      }
    });
  };

  useEffect(() => {
    const loadScripts = async () => {
      const injectScript = (src, id) => {
        return new Promise((resolve, reject) => {
          if (document.getElementById(id)) return resolve(); 
          const script = document.createElement("script");
          script.src = src;
          script.id = id;
          script.async = false; 
          script.onload = resolve;
          script.onerror = reject;
          document.head.appendChild(script);
        });
      };

      try {
        await injectScript("https://ajax.googleapis.com/ajax/libs/jquery/2.2.4/jquery.min.js", "jquery-script");
        
        const waitForJQuery = setInterval(() => {
          if (window.jQuery) {
            clearInterval(waitForJQuery);
            window.$ = window.jQuery; 

            Promise.all([
              injectScript("https://unpkg.com/leaflet/dist/leaflet.js", "leaflet-js"),
              injectScript("https://widget.mondialrelay.com/parcelshop-picker/jquery.plugin.mondialrelay.parcelshoppicker.min.js", "mr-plugin")
            ]).then(() => {
              if (deliveryMode === 'MONDIAL_RELAY') loadMondialRelayWidget();
            });
          }
        }, 50);
      } catch (err) {
        console.error("❌ Erreur scripts:", err);
      }
    };
    loadScripts();
  }, []); 

  useEffect(() => {
     if (deliveryMode === 'MONDIAL_RELAY' && window.$ && window.$.fn.MR_ParcelShopPicker) {
         loadMondialRelayWidget();
     }
  }, [deliveryMode]);

  const handleOrder = async (e) => {
    e.preventDefault();

    if (!isBoxMystereCart && rentalItems.length > 0 && subscriptionPrice === 0) {
        alert("Pour plus de 9 jouets, veuillez nous contacter.");
        return;
    }
    if (deliveryMode === 'DOMICILE' && !canSubmit) {
        alert("Adresse non éligible domicile.");
        return;
    }
    if (deliveryMode === 'MONDIAL_RELAY' && !selectedRelay) {
        alert("Veuillez sélectionner un point relais.");
        return;
    }
    if (promoCode && promoStatus !== "success") {
        alert("Le code promo n'est plus valide. Veuillez retourner au panier pour le corriger.");
        return;
    }

    setIsSubmitting(true);

    try {
      const relayCity = selectedRelay
        ? (selectedRelay.country && selectedRelay.country !== 'FR'
            ? `${selectedRelay.city} (${selectedRelay.country})`
            : selectedRelay.city)
        : "";

      const finalShippingData = {
        shippingName: deliveryMode === 'MONDIAL_RELAY'
            ? selectedRelay.name
            : `${shipping.firstName} ${shipping.lastName}`,
        shippingPhone: shipping.phone,
        shippingAddress: deliveryMode === 'MONDIAL_RELAY' ? selectedRelay.address : shipping.address,
        shippingZip: deliveryMode === 'MONDIAL_RELAY' ? selectedRelay.zip : shipping.zipCode,
        shippingCity: deliveryMode === 'MONDIAL_RELAY' ? relayCity : shipping.city,
        mondialRelayPointId: deliveryMode === 'MONDIAL_RELAY' ? selectedRelay.id : "DOMICILE"
      };

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cartItems: cart.items,
          cartId: cart.id,
          shippingData: finalShippingData,
          promoCode: promoCode || null,
          childAge: boxMystereData?.childAge || null,
          childGender: boxMystereData?.childGender || null,
        })
      });

      const data = await res.json();
      if (data.url) {
        window.location.href = data.url; 
      } else {
        alert("Erreur init paiement : " + (data.error || "Inconnue"));
        setIsSubmitting(false);
      }
    } catch (error) {
      console.error(error);
      alert("Erreur connexion.");
      setIsSubmitting(false);
    }
  };

  const handleGiftOrder = async (e) => {
    e.preventDefault();
    setGiftError("");
    if (!acceptCgv) {
      setGiftError("Cochez l'acceptation des conditions générales de vente.");
      return;
    }
    if (postalDelivery && (!shipping.firstName.trim() || !shipping.lastName.trim() || !shipping.address.trim() || !shipping.zipCode.trim() || !shipping.city.trim())) {
      setGiftError("Renseignez les coordonnées de livraison postale.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cartItems: cart.items,
          cartId: cart.id,
          giftDeliveryMethod: postalDelivery ? "POSTAL" : "EMAIL",
          shippingData: postalDelivery ? {
            shippingName: `${shipping.firstName} ${shipping.lastName}`.trim(),
            shippingPhone: shipping.phone,
            shippingAddress: shipping.address,
            shippingZip: shipping.zipCode,
            shippingCity: shipping.city,
          } : {},
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        setGiftError(data.error || "Le paiement n'a pas pu démarrer.");
        setIsSubmitting(false);
        return;
      }
      window.location.href = data.url;
    } catch {
      setGiftError("Erreur réseau. Réessayez dans un instant.");
      setIsSubmitting(false);
    }
  };

  if (!loading && (!cart.items || cart.items.length === 0)) {
    return <div className="page-container cart-empty-msg">Votre panier est vide.</div>;
  }

  if (!loading && isGiftCart) {
    const giftItem = cart.items[0];
    const meta = giftItem.giftMetadata || {};
    const recipient = [meta.recipientFirstName, meta.recipientLastName].filter(Boolean).join(" ");
    return (
      <div className="page-container">
        <h1 className="page-title">Payer la carte cadeau</h1>
        <form className="checkout-grid" onSubmit={handleGiftOrder}>
          <div>
            <div className="card-section">
              <h2 className="section-title">Réception de la carte</h2>
              <div className="gift-pay-choice">
                <button
                  type="button"
                  className={`gift-pay-option${!postalDelivery ? " gift-pay-option--active" : ""}`}
                  onClick={() => setPostalDelivery(false)}
                >
                  <strong>Non — envoi par e-mail</strong>
                  <span>Le code part par mail, sans frais supplémentaires.</span>
                </button>
                <button
                  type="button"
                  className={`gift-pay-option${postalDelivery ? " gift-pay-option--active" : ""}`}
                  onClick={() => setPostalDelivery(true)}
                >
                  <strong>Oui — carte postale à domicile</strong>
                  <span>+ 2,00 € de frais d&apos;envoi.</span>
                </button>
              </div>

              {postalDelivery && (
                <div className="gift-pay-address">
                  <div className="gift-pay-address-row">
                    <input className="input-field" placeholder="Prénom" value={shipping.firstName} onChange={(e) => setShipping({ ...shipping, firstName: e.target.value })} />
                    <input className="input-field" placeholder="Nom" value={shipping.lastName} onChange={(e) => setShipping({ ...shipping, lastName: e.target.value })} />
                  </div>
                  <input className="input-field" placeholder="Adresse" value={shipping.address} onChange={(e) => setShipping({ ...shipping, address: e.target.value })} />
                  <div className="gift-pay-address-row">
                    <input className="input-field" placeholder="Code postal" value={shipping.zipCode} onChange={(e) => setShipping({ ...shipping, zipCode: e.target.value })} />
                    <input className="input-field" placeholder="Ville" value={shipping.city} onChange={(e) => setShipping({ ...shipping, city: e.target.value })} />
                  </div>
                  <input
                    type="tel"
                    pattern="(\+|00)?[0-9][0-9\s\-\.]{7,18}"
                    maxLength={20}
                    title="Veuillez entrer un numéro de téléphone valide (ex: 06 12 34 56 78, +33 6 12 34 56 78 ou +32 470 12 34 56)"
                    className="input-field"
                    placeholder="Téléphone"
                    value={shipping.phone}
                    onChange={(e) => setShipping({
                      ...shipping,
                      phone: e.target.value.replace(/[^0-9+\s\-\.]/g, ''),
                    })}
                  />
                </div>
              )}
            </div>
          </div>

          <div className="card-section">
            <h2 className="section-title"><Gift size={18} color="#FF8C94" /> Récapitulatif</h2>
            <p>Carte cadeau — {giftAmount.toFixed(0)} €</p>
            {meta.offerToSomeone && recipient && <p>Pour {recipient}</p>}
            {postalDelivery && <p>Livraison postale — 2,00 €</p>}
            <div className="total-row">
              <span>Total à régler</span>
              <span>{(giftAmount + postalFee).toFixed(2)} €</span>
            </div>
            <label className="gift-cgv">
              <input type="checkbox" checked={acceptCgv} onChange={(e) => setAcceptCgv(e.target.checked)} />
              <span>
                J&apos;accepte les <a href="/conditions-generales-de-vente" target="_blank" rel="noreferrer">conditions générales de vente</a>.
              </span>
            </label>
            {giftError && <p className="gift-pay-error">{giftError}</p>}
            <button type="submit" className={`submit-btn${isSubmitting ? " disabled" : ""}`} disabled={isSubmitting}>
              {isSubmitting ? "Redirection..." : "Payer la carte cadeau"} <ShieldCheck size={20} />
            </button>
            <p className="secure-text">Paiement sécurisé par Stripe.</p>
          </div>
        </form>
      </div>
    );
  }

  return (
  <div className="page-container">
    <link rel="stylesheet" href="https://unpkg.com/leaflet/dist/leaflet.css" />

    <h1 className="page-title">Finaliser mon abonnement 🔒</h1>

      <div className="checkout-grid">
        
        {/* COLONNE GAUCHE (Formulaire) */}
        <div>
          {/* Mode de livraison */}
          <div className="card-section">
             <h2 className="section-title">
              <Truck color="#88D4AB" /> Mode de livraison
            </h2>

            <div className="info-box">
                <strong className="info-title"><AlertCircle size={16}/> Info Livraison :</strong>
                La livraison à domicile est assurée par nos soins uniquement sur <strong>Fabrègues, Saussan et Pignan</strong>.
                Pour toute autre ville en <strong>France métropolitaine et au Benelux (Belgique, Luxembourg, Pays-Bas)</strong>, merci de choisir un <strong>Point Relais Mondial Relay</strong>.
            </div>

            <div className="delivery-buttons-container">
                <button 
                    type="button"
                    onClick={() => setDeliveryMode("DOMICILE")}
                    className={`delivery-btn ${deliveryMode === "DOMICILE" ? "active" : ""}`}
                >
                    🏠 Domicile
                </button>
                <button 
                    type="button"
                    onClick={() => setDeliveryMode("MONDIAL_RELAY")}
                    className={`delivery-btn ${deliveryMode === "MONDIAL_RELAY" ? "active" : ""}`}
                >
                   📦 Point Relais <span className="badge-recommend">Recommandé</span>
                </button>
            </div>
          </div>

          {/* Coordonnées */}
          <div className="card-section">
            <h2 className="section-title">📍 Mes Coordonnées</h2>
            
            <form id="payment-form" onSubmit={handleOrder} className="form-grid">
              <div className="row-grid-2">
                <input required placeholder="Prénom" className="input-field"
                  value={shipping.firstName} onChange={(e) => setShipping({...shipping, firstName: e.target.value})} />
                <input required placeholder="Nom" className="input-field"
                  value={shipping.lastName} onChange={(e) => setShipping({...shipping, lastName: e.target.value})} />
              </div>

              {/* Domicile */}
              {deliveryMode === 'DOMICILE' && (
                  <>
                    <input required placeholder="Adresse (Rue, n°...)" className="input-field full-width"
                        value={shipping.address} onChange={(e) => setShipping({...shipping, address: e.target.value})} />
                    
                    <div className="row-grid-1-2">
                        <input required placeholder="Code Postal" 
                        className={`input-field ${!canSubmit && shipping.zipCode ? 'input-error' : ''}`}
                        value={shipping.zipCode} 
                        onChange={(e) => setShipping({...shipping, zipCode: e.target.value})} 
                        />
                        <input required placeholder="Ville (ex: Pignan)" 
                        className={`input-field ${!canSubmit && shipping.city ? 'input-error' : ''}`}
                        value={shipping.city} 
                        onChange={(e) => setShipping({...shipping, city: e.target.value})} 
                        />
                    </div>
                    
                    {!canSubmit && shipping.zipCode && shipping.city && (
                        <div className="error-msg">
                            ⚠️ Livraison impossible (Zone non desservie). Choisissez Mondial Relay.
                        </div>
                    )}
                  </>
              )}

              <input
                type="tel"
                required
                pattern="(\+|00)?[0-9][0-9\s\-\.]{7,18}"
                maxLength={20}
                title="Veuillez entrer un numéro de téléphone valide (ex: 06 12 34 56 78, +33 6 12 34 56 78 ou +32 470 12 34 56)"
                placeholder="Téléphone (pour le suivi)"
                className="input-field full-width"
                value={shipping.phone}
                onChange={(e) => setShipping({
                  ...shipping,
                  phone: e.target.value.replace(/[^0-9+\s\-\.]/g, ''),
                })}
              />
            
              {deliveryMode === 'MONDIAL_RELAY' && (
                  <div className="relay-section-wrapper">
                      <p className="relay-title">Choisissez votre point de retrait :</p>
                      
                      {/* CONTENEUR DU WIDGET */}
                      <div id="Zone_Widget" className="mondial-relay-widget-container"></div>
                      
                      {selectedRelay && (
                          <div className="relay-selected-box">
                              <strong>Point sélectionné :</strong><br/>
                              {selectedRelay.name}<br/>
                              {selectedRelay.address}, {selectedRelay.zip} {selectedRelay.city}
                              {selectedRelay.country && selectedRelay.country !== 'FR' ? ` (${selectedRelay.country})` : ''}
                          </div>
                      )}
                  </div>
              )}
            </form>
          </div>
        </div>

        {/* COLONNE DROITE (Récap) */}
        <div>
          <div className="summary-card">
            <h3 className="summary-title">Mon Panier</h3>
            <div className="cart-items-list">
              {rentalItems.map(item => (
                <div key={item.id} className="cart-item-row">
                  <Package size={16} color="#2E1D21" />
                  <span>{item.quantity}x {item.product.name}</span>
                  <span className="item-badge item-badge--rental">Box Jouet</span>
                </div>
              ))}
              {purchaseItems.map(item => (
                <div key={item.id} className="cart-item-row">
                  <Package size={16} color="#2E1D21" />
                  <span>{item.quantity}x {item.product.name}</span>
                  <span className="item-badge item-badge--purchase">Achat définitif</span>
                </div>
              ))}
            </div>

            <div className="divider"></div>

            {rentalItems.length > 0 && (
              <div className="price-row">
                <span>{planName}</span>
                <strong>{Number(subscriptionPrice).toFixed(2)}€ <span className="month-suffix">/mois</span></strong>
              </div>
            )}

            {purchaseItems.length > 0 && (
              <div className="price-row">
                <span>Achat définitif ({purchaseItems.reduce((acc, item) => acc + item.quantity, 0)} article{purchaseItems.reduce((acc, item) => acc + item.quantity, 0) > 1 ? 's' : ''})</span>
                <strong>{purchaseTotal.toFixed(2)}€</strong>
              </div>
            )}

            <div className="price-row-small">
              <span>Livraison</span>
              <span className="free-text">OFFERTE</span>
            </div>

            {deliveryMode === 'MONDIAL_RELAY' && selectedRelay && (
                <div className="relay-summary">
                    <span className="icon-text-row"> <MapPin size={14}/> Livraison à :</span>
                    <strong>{selectedRelay.name}</strong><br/>
                    {selectedRelay.city}{selectedRelay.country && selectedRelay.country !== 'FR' ? ` (${selectedRelay.country})` : ''} ({selectedRelay.id})
                </div>
            )}
            
            <div className="divider"></div>
            
            {/* CORRECTION: Affichage explicite de l'utilisation de la cagnotte */}
            {giftCredit > 0 && (
              <div className="gift-credit-row" style={{ display: 'block' }}>
                <div className="flex justify-between items-center w-full">
                  <div className="flex items-center gap-2">
                    <Gift size={18} color="#FFC93C" />
                    <span>Crédit carte cadeau disponible :</span>
                  </div>
                  <strong>
                    {(giftCredit / 100).toLocaleString("fr-FR", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}€
                  </strong>
                </div>
                <p className="text-xs text-[#2E1D21] opacity-70 italic mt-1 ml-6">
                  * S&apos;applique uniquement sur l&apos;abonnement (location).
                </p>
              </div>
            )}
            
            <div className="divider"></div>
            
            {/* CORRECTION: Affichage du prix barré conditionné */}
            <div className="total-row">
              <span>Total à régler</span>
              {creditToDeduct > 0 && totalToday > 0 ? (
                <span className="total-row__values">
                  <span className="total-row__old">{totalToday.toFixed(2)}€</span>
                  <span className="total-row__new">{totalAfterCredit.toFixed(2)}€</span>
                </span>
              ) : (
                <span>{totalToday.toFixed(2)}€</span>
              )}
            </div>

            <button 
              type="submit" 
              form="payment-form"
              disabled={isSubmitting || (!isBoxMystereCart && rentalItems.length > 0 && subscriptionPrice === 0) || (deliveryMode === 'DOMICILE' && !canSubmit) || (!!promoCode && promoStatus !== "success")}
              className={`submit-btn ${(isSubmitting || (deliveryMode === 'DOMICILE' && !canSubmit)) ? 'disabled' : ''}`}
            >
              {isSubmitting ? "Validation..." : "Payer et Valider"} <ShieldCheck size={20} />
            </button>
            
            <p className="secure-text">Paiement sécurisé. En validant, vous acceptez les CGV.</p>
          </div>

      {promoCode && promoStatus === "loading" && (
        <div className="promo-banner promo-banner--loading">
          <span className="promo-banner__icon">⏳</span>
          <div>
            <p className="promo-banner__title">Vérification du code promo {promoCode}...</p>
          </div>
        </div>
      )}

      {promoCode && promoStatus === "success" && (
        <div className="promo-banner">
          <span className="promo-banner__icon">🎁</span>
          <div>
            <p className="promo-banner__title">
              {promoCode === 'BIBLIOMOISOFFERT'
                ? 'Offre de bienvenue activée !'
                : `Code promo bien activé : ${promoCode} !`}
            </p>
            <p className="promo-banner__text">
              {promoCode === 'BIBLIOMOISOFFERT'
                ? 'Vous réglez votre première box aujourd\'hui, et votre prochain mois sera à 0€.'
                : promoMessage || 'La réduction s\'appliquera automatiquement et de manière sécurisée au paiement.'}
            </p>
          </div>
        </div>
      )}

      {promoCode && promoStatus === "error" && (
        <div className="promo-banner promo-banner--error">
          <span className="promo-banner__icon">⚠️</span>
          <div>
            <p className="promo-banner__title">Code promo invalide</p>
            <p className="promo-banner__text">
              {promoMessage} Retournez au panier pour le retirer ou en saisir un autre.
            </p>
          </div>
        </div>
      )}
        </div>
      </div>
    </div>
  );
}