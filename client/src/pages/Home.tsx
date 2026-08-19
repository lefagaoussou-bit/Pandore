import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Phone, Mail, MapPin, Truck, Leaf, Clock, AlertCircle, X, ShoppingCart, MessageCircle, Star, MapIcon, CheckCircle, Ghost } from "lucide-react";
import { useEffect, useState } from "react";

export default function Home() {
  // The useAuth hook provides authentication state.
  // To implement login/logout, call logout(), or start login from an event
  // handler: onClick={() => startLogin()} (imported from "@/const"). Never call
  // startLogin() during render (no href={startLogin()}) — it mints a one-time
  // nonce cookie and must run only at the moment of navigation.
  let { user, loading, error, isAuthenticated, logout } = useAuth();

  const [activeTab, setActiveTab] = useState("fresh");
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [userReview, setUserReview] = useState("");
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviews, setReviews] = useState<Array<{name: string; rating: number; text: string}>>([]);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [cart, setCart] = useState<Array<{id: string; name: string; price: number; quantity: number}>>([]);
  const [showCart, setShowCart] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);
  const [showProductDetail, setShowProductDetail] = useState(false);
  const [smokedFishQuantity, setSmokedFishQuantity] = useState<'500g' | '1kg'>('500g');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [lightboxMedia, setLightboxMedia] = useState<{ type: 'image' | 'video'; src: string; alt: string } | null>(null);
  const [galleryFilter, setGalleryFilter] = useState<'all' | 'fresh' | 'smoked' | 'farm'>('all');
  const [orderValidated, setOrderValidated] = useState(false);
  const [orderSaved, setOrderSaved] = useState(false);
  const [orderSubmitted, setOrderSubmitted] = useState(false);
  const [orderNumber, setOrderNumber] = useState(() => `PD-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`);

  const resetOrderForm = () => {
    setOrderData({ freshFish: 0, smokedFish500g: 0, smokedFish1kg: 0, name: "", phone: "", address: "", deliveryTime: "morning" });
    setOrderValidated(false);
    setOrderSaved(false);
    setOrderSubmitted(false);
    setOrderNumber(`PD-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`);
  };

  const openNewOrder = () => {
    resetOrderForm();
    setShowCart(false);
    setShowOrderForm(true);
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        setShowCart(false);
        setShowOrderForm(false);
        setShowProductDetail(false);
        setLightboxMedia(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const productDetails: {[key: string]: {name: string; description: string; recipes: string[]; cookingTips: string[]}} = {
    fresh: {
      name: "Silure frais",
      description: "Silure frais de qualité premium, idéal pour les grillades et les sauces traditionnelles. Riche en protéines et en oméga-3.",
      recipes: [
        "Silure grillé à la sauce arachide (Sénégal): Griller le silure entier, servir avec une sauce arachide riche et des légumes.",
        "Silure à la tomate et oignons (Mali): Poêler le silure avec tomates, oignons et épices, servir avec du riz blanc.",
        "Mafé de silure (Guinée): Silure braisé dans une sauce cacahuète épaisse avec légumes racines.",
        "Silure au court-bouillon (Côte d'Ivoire): Pocher le silure dans un court-bouillon avec citron et herbes aromatiques."
      ],
      cookingTips: [
        "Nettoyer le silure et retirer les arêtes principales avant la cuisson.",
        "Cuire à feu moyen pour éviter que la chair ne se désagrège.",
        "Laisser reposer 15 minutes après la cuisson pour que les saveurs se développent.",
        "Le silure frais se conserve 2-3 jours au réfrigérateur."
      ]
    },
    smoked: {
      name: "Silure fumé premium",
      description: "Silure fumé traditionnel de qualité premium. Disponible en 500g (3000 FCFA) ou 1kg (5000 FCFA). Achetez en kg pour économiser 25% par rapport au demi-kilo!",
      recipes: [
        "Silure fumé à l'arachide (Burkina Faso): Effilocher le silure fumé et le mélanger avec une sauce arachide crémeuse.",
        "Attiéké-silure fumé (Côte d'Ivoire): Servir le silure fumé effiloché sur un lit d'attiéké avec sauce tomate.",
        "Thiéboudienne au silure fumé (Sénégal): Riz avec silure fumé, légumes et sauce tomate riche.",
        "Silure fumé aux épices (Maroc): Silure fumé avec cumin, coriandre et sauce tomate épicée."
      ],
      cookingTips: [
        "Le silure fumé est prêt à manger, peut être consommé froid ou réchauffé.",
        "Effilocher délicatement pour éviter de perdre les saveurs.",
        "Réchauffer à feu doux avec un peu d'eau pour préserver l'humidité.",
        "Se conserve jusqu'à 1 an dans un endroit sec et aéré après aération initiale."
      ]
    }
  };
  const [promoCode, setPromoCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{code: string; discount: number} | null>(null);
  const [toast, setToast] = useState<{message: string; type: 'success' | 'error'} | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({message, type});
    setTimeout(() => setToast(null), 3000);
  };

  const promoCodes: {[key: string]: number} = {
    "GROS10": 10,
    "PANDORE5": 5,
    "BAMAKO15": 15,
    "SILURE20": 20
  };

  const applyPromoCode = () => {
    const discount = promoCodes[promoCode.toUpperCase()];
    if (discount) {
      setAppliedPromo({code: promoCode.toUpperCase(), discount});
      setPromoCode("");
    }
  };

  const removePromoCode = () => {
    setAppliedPromo(null);
  };

  const addToCart = (id: string, name: string, price: number) => {
    const existing = cart.find(item => item.id === id);
    if (existing) {
      setCart(cart.map(item => item.id === id ? {...item, quantity: item.quantity + 1} : item));
    } else {
      setCart([...cart, {id, name, price, quantity: 1}]);
    }
    showToast(`${name} ajouté au panier!`);
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const updateCartQuantity = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(id);
    } else {
      setCart(cart.map(item => item.id === id ? {...item, quantity} : item));
    }
  };

  const getCartProductsTotal = () => cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  const getCartShipping = () => cart.length > 0 ? 2000 : 0;

  const getCartSubtotal = () => getCartProductsTotal();

  const getDiscountAmount = () => {
    if (appliedPromo) {
      return Math.round(getCartProductsTotal() * (appliedPromo.discount / 100));
    }
    return 0;
  };

  const getCartTotal = () => getCartProductsTotal() - getDiscountAmount() + getCartShipping();

  const getOrderProductsTotal = () => (
    orderData.freshFish * 2500 +
    orderData.smokedFish500g * 3000 +
    orderData.smokedFish1kg * 5000
  );

  const getOrderTotal = () => getOrderProductsTotal() + (getOrderProductsTotal() > 0 ? 2000 : 0);

  const createOrder = trpc.orders.create.useMutation();

  const getOrderItems = () => [
    { id: 'freshFish', name: 'Silure frais (kg)', price: 2500, quantity: orderData.freshFish },
    { id: 'smokedFish500g', name: 'Silure fumé 500 g', price: 3000, quantity: orderData.smokedFish500g },
    { id: 'smokedFish1kg', name: 'Silure fumé 1 kg', price: 5000, quantity: orderData.smokedFish1kg },
  ].filter(item => item.quantity > 0);

  const getOrderMessage = () => `Bonjour Pandore, je vous envoie la commande ${orderNumber}. ${getOrderItems().map(item => `${item.quantity} × ${item.name}`).join(', ')}. Total estimé : ${getOrderTotal().toLocaleString('fr-FR')} FCFA. Nom : ${orderData.name}. Téléphone : ${orderData.phone}. Adresse : ${orderData.address}. Créneau : ${orderData.deliveryTime === 'morning' ? '9h - 13h' : '15h - 19h'}.`;

  const removeOrderItem = (field: 'freshFish' | 'smokedFish500g' | 'smokedFish1kg') => {
    setOrderData((current) => ({ ...current, [field]: 0 }));
    setOrderValidated(false);
  };

  const validateOrder = async () => {
    if (getOrderProductsTotal() <= 0) {
      showToast('Ajoutez au moins un article à la fiche.', 'error');
      return;
    }
    if (!orderData.name.trim() || !orderData.phone.trim() || !orderData.address.trim()) {
      showToast('Renseignez votre nom, téléphone et adresse avant de valider.', 'error');
      return;
    }
    try {
      await createOrder.mutateAsync({
        orderNumber,
        customerName: orderData.name.trim(),
        customerEmail: '',
        customerPhone: orderData.phone.trim(),
        deliveryAddress: orderData.address.trim(),
        deliverySlot: orderData.deliveryTime === 'morning' ? '9h - 13h' : '15h - 19h',
        items: getOrderItems(),
        subtotal: getOrderProductsTotal(),
        deliveryFee: getOrderProductsTotal() > 0 ? 2000 : 0,
        total: getOrderTotal(),
      });
      setOrderSaved(true);
      setOrderValidated(true);
      showToast(`Fiche ${orderNumber} enregistrée. Vous pouvez maintenant l’envoyer.`);
    } catch {
      showToast('Impossible d’enregistrer la commande. Réessayez dans un instant.', 'error');
    }
  };

  const handleSendOrder = async (channel: 'whatsapp' | 'snapchat') => {
    const message = getOrderMessage();
    if (!orderSaved) {
      showToast('Validez d’abord la fiche pour enregistrer la commande.', 'error');
      return;
    }
    if (channel === 'whatsapp') {
      window.open(`https://wa.me/22375644945?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
      setOrderSubmitted(true);
      showToast(`Commande ${orderNumber} ouverte sur WhatsApp.`);
      return;
    }
    try {
      await navigator.clipboard.writeText(message);
    } catch {
      // Clipboard may be unavailable in some in-app browsers; Snapchat still opens.
    }
    window.open('https://www.snapchat.com/add/lefagaoussou2020', '_blank', 'noopener,noreferrer');
    setOrderSubmitted(true);
    showToast('Commande copiée : colle-la dans Snapchat après ouverture du profil.');
  };

  const handleNewsletterSubscribe = () => {
    if (newsletterEmail.includes("@")) {
      setNewsletterSubscribed(true);
      setNewsletterEmail("");
      setTimeout(() => setNewsletterSubscribed(false), 3000);
    }
  };
  const [orderData, setOrderData] = useState({
    freshFish: 0,
    smokedFish500g: 0,
    smokedFish1kg: 0,
    name: "",
    phone: "",
    address: "",
    deliveryTime: "morning"
  });

  const testimonials = [
    {
      name: "Aïssatou Keita",
      role: "Restauratrice à Bamako",
      text: "Pandore m'a changé la vie ! La qualité du silure est exceptionnelle et la livraison est toujours à l'heure. Mes clients adorent !",
      rating: 5
    },
    {
      name: "Moussa Diallo",
      role: "Particulier",
      text: "Commande simple, paiement facile par Orange Money, et le silure frais arrive en parfait état. Je recommande vivement Pandore !",
      rating: 5
    },
    {
      name: "Fatoumata Cissé",
      role: "Gérante de restaurant",
      text: "Le silure fumé de Pandore est délicieux et se conserve longtemps. C'est devenu mon fournisseur régulier.",
      rating: 5
    }
  ];

  const blogArticles = [
    {
      id: 1,
      title: "5 recettes délicieuses avec le silure frais",
      excerpt: "Découvrez comment préparer le silure frais de Pandore avec ces 5 recettes traditionnelles maliennes qui raviront votre famille.",
      date: "15 Juin 2026",
      category: "Recettes"
    },
    {
      id: 2,
      title: "Comment bien conserver votre silure fumé ?",
      excerpt: "Guide complet pour maximiser la durée de conservation de votre silure fumé. Conseils pratiques et astuces de stockage.",
      date: "10 Juin 2026",
      category: "Conservation"
    },
    {
      id: 3,
      title: "Les bienfaits nutritionnels du silure",
      excerpt: "Le silure est riche en protéines et oméga-3. Apprenez pourquoi c'est un excellent choix pour votre santé et celle de votre famille.",
      date: "5 Juin 2026",
      category: "Santé"
    }
  ];

  const handleSubmitReview = () => {
    if (userRating > 0 && userReview.trim()) {
      setReviews([...reviews, { name: "Client Pandore", rating: userRating, text: userReview }]);
      setUserRating(0);
      setUserReview("");
      setShowReviewForm(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      {/* Header/Navigation */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-slate-900/90 border-b border-amber-500/30 shadow-xl">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-slate-950/80 flex items-center justify-center shadow-lg overflow-hidden border border-amber-400/60">
              <img src="/manus-storage/pandore-logo-gaoussou-gd-final_8250d933.png" alt="Logo Pandore — Gaoussou DIAKITE" className="w-full h-full object-cover" />
            </div>
            <div>
              <h1 className="text-white font-bold text-lg">Pandore</h1>
              <p className="text-xs bg-gradient-to-r from-amber-300 to-orange-300 bg-clip-text text-transparent font-semibold">Silure frais & fumé</p>
            </div>
          </div>
          <nav className="hidden md:flex gap-8 items-center">
            <a href="#products" className="text-slate-300 hover:text-amber-300 transition font-medium">Produits</a>
            <a href="#delivery" className="text-slate-300 hover:text-amber-300 transition font-medium">Livraison</a>
            <a href="#about" className="text-slate-300 hover:text-amber-300 transition font-medium">À propos</a>
            <a href="#contact" className="text-slate-300 hover:text-amber-300 transition font-medium">Contact</a>
            <button 
              onClick={() => setShowCart(true)}
              aria-label={`Ouvrir le panier${cart.length > 0 ? ` (${cart.length} article${cart.length > 1 ? 's' : ''})` : ''}`}
              className="relative px-4 py-2 rounded-lg bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-semibold transition flex items-center gap-2 shadow-lg"
            >
              <ShoppingCart className="w-5 h-5" />
              Panier
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {cart.length}
                </span>
              )}
            </button>
          </nav>
          <div className="flex items-center gap-2 md:hidden">
            <button onClick={() => openNewOrder()} className="rounded-lg bg-amber-500 px-3 py-2 text-sm font-bold text-white" aria-label="Commander">Commander</button>
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="rounded-lg border border-slate-600 p-2 text-white" aria-expanded={mobileMenuOpen} aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}>
              <span className="text-xl leading-none">{mobileMenuOpen ? '×' : '☰'}</span>
            </button>
          </div>
        </div>
        {mobileMenuOpen && (
          <nav className="border-t border-slate-700 bg-slate-950 px-4 py-4 md:hidden">
            <div className="mx-auto flex max-w-6xl flex-col gap-3">
              {[
                ['#products', 'Produits'],
                ['#delivery', 'Livraison'],
                ['#about', 'À propos'],
                ['#contact', 'Contact'],
              ].map(([href, label]) => (
                <a key={href} href={href} onClick={() => setMobileMenuOpen(false)} className="rounded-lg px-3 py-3 font-semibold text-slate-200 hover:bg-slate-800 hover:text-amber-300">{label}</a>
              ))}
              <button onClick={() => { setShowCart(true); setMobileMenuOpen(false); }} className="flex items-center gap-2 rounded-lg bg-slate-800 px-3 py-3 text-left font-semibold text-white">
                <ShoppingCart className="h-5 w-5" /> Ouvrir le panier {cart.length > 0 ? `(${cart.length})` : ''}
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* Premium Hero Section */}
      <section className="relative py-24 md:py-40 overflow-hidden">
        {/* Multi-layer background */}
        <div className="absolute inset-0 bg-gradient-to-r from-amber-950/60 via-orange-900/40 to-teal-950/60"></div>
        <div className="absolute inset-0 opacity-20" style={{
          backgroundImage: 'url(/manus-storage/pandore_accent_pattern_2e7eae5f.png)',
          backgroundSize: '400px 400px',
          backgroundPosition: '0 0',
          backgroundAttachment: 'fixed'
        }}></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl"></div>
        
        <div className="relative max-w-6xl mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            {/* Left Content */}
            <div className="space-y-8">
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-amber-300/70 bg-slate-950/70 shadow-2xl">
                    <img src="/manus-storage/pandore-logo-gaoussou-gd-final_8250d933.png" alt="Logo Pandore" className="h-full w-full object-cover" />
                  </div>
                  <div className="inline-block px-5 py-2 rounded-full bg-gradient-to-r from-amber-500/40 to-orange-500/40 border border-amber-400/60 backdrop-blur-sm hover:border-amber-300/80 transition">
                    <span className="text-amber-200 text-sm font-bold">✓ Commande 7j/7 • Livraison • Paiement mobile</span>
                  </div>
                </div>
                <h2 className="text-5xl sm:text-6xl md:text-7xl font-black text-white mb-6 leading-[0.98] drop-shadow-2xl">Votre silure frais ou fumé, direct du bassin à votre assiette</h2>
                <p className="text-slate-100 text-lg leading-relaxed drop-shadow-lg font-medium">Pandore vend uniquement du silure, en version frais et fumé, pour les particuliers et les restaurants à Bamako. Commandez simplement, payez par Orange Money ou Sama Money, et recevez votre commande dans le créneau choisi.</p>
              </div>
              
              <div className="flex gap-4 pt-6">
                <a href="#products" className="inline-block px-8 py-4 rounded-xl bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-bold transition transform hover:scale-105 shadow-2xl text-lg">Voir les produits</a>
                <button onClick={() => openNewOrder()} className="px-8 py-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold transition transform hover:scale-105 shadow-2xl flex items-center gap-2 text-lg">
                  <ShoppingCart className="w-6 h-6" />
                  Commander
                </button>
              </div>
              
              <div className="p-8 rounded-2xl bg-gradient-to-br from-amber-900/50 to-orange-900/40 border border-amber-400/60 backdrop-blur-sm shadow-2xl hover:border-amber-300/80 transition">
                <p className="text-sm text-amber-200 mb-4 font-bold">🎉 PROMOTION EN COURS</p>
                <p className="text-white font-bold text-xl">Silure frais : 2 500 FCFA/kg</p>
                <p className="text-white font-bold text-xl">Silure fumé : 3 000 FCFA/500g • 5 000 FCFA/kg</p>
              </div>
            </div>
            
            {/* Right Content - Benefits Cards */}
            <div className="hidden md:block space-y-5">
              <div className="p-8 rounded-2xl bg-gradient-to-br from-teal-900/50 to-teal-800/40 border border-teal-400/60 backdrop-blur-sm hover:border-teal-300/80 transition shadow-2xl hover:shadow-3xl transform hover:scale-105">
                <CheckIcon className="w-8 h-8 text-teal-300 mb-4" />
                <h3 className="text-white font-bold text-lg mb-3">Qualité Premium</h3>
                <p className="text-slate-200 text-sm leading-relaxed">Silure frais, prix justes, livraison rapide, service client réactif et commande ultra-simple.</p>
              </div>
              <div className="p-8 rounded-2xl bg-gradient-to-br from-amber-900/50 to-orange-800/40 border border-amber-400/60 backdrop-blur-sm hover:border-amber-300/80 transition shadow-2xl hover:shadow-3xl transform hover:scale-105">
                <DollarIcon className="w-8 h-8 text-amber-300 mb-4" />
                <h3 className="text-white font-bold text-lg mb-3">Paiement Flexible</h3>
                <p className="text-slate-200 text-sm leading-relaxed">Orange Money ou Sama Money sur +223 75 64 49 45, ou paiement en espèces à la livraison.</p>
              </div>
              <div className="p-8 rounded-2xl bg-gradient-to-br from-cyan-900/50 to-teal-800/40 border border-cyan-400/60 backdrop-blur-sm hover:border-cyan-300/80 transition shadow-2xl hover:shadow-3xl transform hover:scale-105">
                <TruckIcon className="w-8 h-8 text-cyan-300 mb-4" />
                <h3 className="text-white font-bold text-lg mb-3">Livraison Rapide</h3>
                <p className="text-slate-200 text-sm leading-relaxed">Bamako-ville (6 communes) : 2 000 FCFA. Autres zones : sur demande.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Products Section */}
      <section id="products" className="max-w-6xl mx-auto px-4 py-20">
        <h2 className="text-5xl font-black text-white mb-16 text-center drop-shadow-lg">Nos produits premium</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {/* Fresh Fish */}
          <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900 border border-teal-500/50 hover:border-teal-400/80 transition shadow-2xl hover:shadow-3xl transform hover:scale-105">
            <div className="h-48 bg-slate-700 overflow-hidden">
              <img src="/manus-storage/silure_frais_authentique_fbae98fb.webp" alt="Silure frais" className="w-full h-full object-contain" />
            </div>
            <div className="p-6">
              <h3 className="text-2xl font-bold text-white mb-2">Silure frais</h3>
              <p className="text-slate-300 text-sm mb-4">Silure frais de qualité, idéal pour les grillades et les sauces traditionnelles.</p>
              <p className="text-teal-400 font-bold text-2xl mb-4">2 500 FCFA/kg</p>
              <div className="flex gap-2 flex-col">
                <button onClick={() => {setSelectedProduct('fresh'); setShowProductDetail(true);}} className="w-full px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-semibold transition text-sm">Voir recettes</button>
                <div className="flex gap-2">
                  <button onClick={() => addToCart('fresh', 'Silure frais', 2500)} className="flex-1 px-4 py-2 rounded-lg bg-teal-500 hover:bg-teal-600 text-white font-semibold transition">Panier</button>
                  <button onClick={() => openNewOrder()} className="flex-1 px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white font-semibold transition">Commander</button>
                </div>
              </div>
            </div>
          </div>

          {/* Smoked Fish Premium - Unified Product */}
          <div className="rounded-2xl overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900 border border-amber-500/50 hover:border-amber-400/80 transition shadow-2xl hover:shadow-3xl transform hover:scale-105">
            <div className="h-48 bg-slate-700 overflow-hidden">
              <video src="/manus-storage/silure_fume_sachet_331d0b60.mp4" className="w-full h-full object-contain" controls />
            </div>
            <div className="p-6">
              <h3 className="text-2xl font-bold text-white mb-2">Silure fumé premium</h3>
              <p className="text-slate-300 text-sm mb-4">Silure fumé traditionnel de qualité premium. Économisez 25% en achetant au kg!</p>
              
              {/* Quantity Selector */}
              <div className="mb-4 space-y-2">
                <label className="text-amber-300 font-semibold text-sm">Choisir la quantité:</label>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setSmokedFishQuantity('500g')}
                    className={`flex-1 px-3 py-2 rounded-lg font-semibold transition text-sm ${
                      smokedFishQuantity === '500g' 
                        ? 'bg-amber-500 text-white' 
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                    }`}
                  >
                    500g
                  </button>
                  <button 
                    onClick={() => setSmokedFishQuantity('1kg')}
                    className={`flex-1 px-3 py-2 rounded-lg font-semibold transition text-sm ${
                      smokedFishQuantity === '1kg' 
                        ? 'bg-amber-500 text-white' 
                        : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                    }`}
                  >
                    1kg
                  </button>
                </div>
              </div>
              
              <p className="text-amber-400 font-bold text-2xl mb-4">
                {smokedFishQuantity === '500g' ? '3 000 FCFA' : '5 000 FCFA/kg'}
              </p>
              
              <div className="flex gap-2 flex-col">
                <button onClick={() => {setSelectedProduct('smoked'); setShowProductDetail(true);}} className="w-full px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white font-semibold transition text-sm">Voir recettes</button>
                <div className="flex gap-2">
                  <button onClick={() => addToCart(`smoked-${smokedFishQuantity}`, `Silure fumé ${smokedFishQuantity}`, smokedFishQuantity === '500g' ? 3000 : 5000)} className="flex-1 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-semibold transition">Panier</button>
                  <button onClick={() => openNewOrder()} className="flex-1 px-4 py-2 rounded-lg bg-amber-700 hover:bg-amber-800 text-white font-semibold transition">Commander</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <h2 className="text-5xl font-black text-white mb-6 text-center drop-shadow-lg">Galerie Pandore</h2>
        <div className="mb-12 flex flex-wrap justify-center gap-3" role="tablist" aria-label="Filtrer la galerie">
          {[
            { id: 'all' as const, label: 'Tout voir' },
            { id: 'fresh' as const, label: 'Poissons frais' },
            { id: 'smoked' as const, label: 'Poissons fumés' },
            { id: 'farm' as const, label: 'La ferme' },
          ].map((filter) => (
            <button
              key={filter.id}
              type="button"
              role="tab"
              aria-selected={galleryFilter === filter.id}
              onClick={() => setGalleryFilter(filter.id)}
              className={`rounded-full border px-5 py-2.5 text-sm font-bold transition duration-200 hover:-translate-y-0.5 ${galleryFilter === filter.id ? 'border-amber-300 bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20' : 'border-slate-600 bg-slate-900/70 text-slate-300 hover:border-teal-300 hover:text-white'}`}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {/* Featured Farm Video */}
          <div className={`${galleryFilter !== 'all' && galleryFilter !== 'farm' ? 'hidden' : ''} rounded-2xl overflow-hidden border border-amber-500/50 bg-slate-800 hover:border-amber-400 transition shadow-xl hover:shadow-2xl`}>
            <video
              src="/manus-storage/pandore-galerie-proprietaire_118f4521.mp4"
              poster="/manus-storage/pandore-galerie-proprietaire-poster_264496fa.png"
              controls
              playsInline
              preload="metadata"
              onClick={() => setLightboxMedia({ type: 'video', src: '/manus-storage/pandore-galerie-proprietaire_118f4521.mp4', alt: 'Vidéo de présentation de Pandore' })}
              className="w-full h-64 object-contain bg-slate-900 cursor-zoom-in"
            />
            <button type="button" onClick={() => openNewOrder()} className="w-full bg-gradient-to-r from-amber-500 to-orange-600 px-5 py-3 text-sm font-black text-white transition hover:from-amber-400 hover:to-orange-500">Commander après la vidéo</button>
          </div>

          {/* Gallery Video 2 - Provided customer video */}
          <div className={`${galleryFilter !== 'all' && galleryFilter !== 'smoked' ? 'hidden' : ''} rounded-2xl overflow-hidden border border-slate-700 bg-slate-800 hover:border-teal-500/50 transition shadow-xl hover:shadow-2xl`}>
            <video
              src="/manus-storage/gallery_video_9262faa3.mp4"
              controls
              playsInline
              preload="metadata"
              onClick={() => setLightboxMedia({ type: 'video', src: '/manus-storage/gallery_video_9262faa3.mp4', alt: 'Silures fumés préparés par Pandore' })}
              className="w-full h-64 object-contain bg-slate-900 cursor-zoom-in"
            />
          </div>

          {/* Gallery Video 3 - Smoking Process */}
          <div className={`${galleryFilter !== 'all' && galleryFilter !== 'smoked' ? 'hidden' : ''} rounded-2xl overflow-hidden border border-slate-700 bg-slate-800 hover:border-teal-500/50 transition shadow-xl hover:shadow-2xl`}>
            <video 
              src="/manus-storage/smoking_process_9b69938b.mp4"
              controls
              playsInline
              onClick={() => setLightboxMedia({ type: 'video', src: '/manus-storage/smoking_process_9b69938b.mp4', alt: 'Processus de fumage Pandore' })}
              className="w-full h-64 object-contain bg-slate-900 cursor-zoom-in"
            />
          </div>

          {/* Gallery Video 3 - Smoked Fish in Bag */}
          <div className={`${galleryFilter !== 'all' && galleryFilter !== 'smoked' ? 'hidden' : ''} rounded-2xl overflow-hidden border border-slate-700 bg-slate-800 hover:border-teal-500/50 transition shadow-xl hover:shadow-2xl`}>
            <video
              src="/manus-storage/silure_fume_sachet_331d0b60.mp4"
              controls
              playsInline
              onClick={() => setLightboxMedia({ type: 'video', src: '/manus-storage/silure_fume_sachet_331d0b60.mp4', alt: 'Silure fumé en sachet' })}
              className="w-full h-64 object-contain bg-slate-900 cursor-zoom-in"
            />
          </div>

          {/* Gallery Video 4 - Small Fish */}
          <div className={`${galleryFilter !== 'all' && galleryFilter !== 'fresh' ? 'hidden' : ''} rounded-2xl overflow-hidden border border-slate-700 bg-slate-800 hover:border-teal-500/50 transition shadow-xl hover:shadow-2xl`}>
            <video
              src="/manus-storage/small_fish_video_492b3ed8.mp4"
              controls
              playsInline
              onClick={() => setLightboxMedia({ type: 'video', src: '/manus-storage/small_fish_video_492b3ed8.mp4', alt: 'Petits silures Pandore' })}
              className="w-full h-64 object-contain bg-slate-900 cursor-zoom-in"
            />
          </div>

          {/* Gallery Photo 1 */}
          <button type="button" onClick={() => setLightboxMedia({ type: 'image', src: '/manus-storage/silure_frais_authentique_fbae98fb.webp', alt: 'Silure frais - Galerie' })} className={`${galleryFilter !== 'all' && galleryFilter !== 'fresh' ? 'hidden' : ''} group rounded-2xl overflow-hidden border border-slate-700 bg-slate-800 hover:border-teal-500/50 transition shadow-xl hover:shadow-2xl text-left`}>
            <img src="/manus-storage/silure_frais_authentique_fbae98fb.webp" alt="Silure frais - Galerie" className="w-full h-64 object-contain bg-slate-900 transition duration-300 group-hover:scale-[1.03]" />
          </button>

          {/* Gallery Photo 2 */}
          <button type="button" onClick={() => setLightboxMedia({ type: 'image', src: '/manus-storage/silure_supplementaire_3163d6ac.webp', alt: 'Silure - Galerie' })} className={`${galleryFilter !== 'all' && galleryFilter !== 'fresh' ? 'hidden' : ''} group rounded-2xl overflow-hidden border border-slate-700 bg-slate-800 hover:border-teal-500/50 transition shadow-xl hover:shadow-2xl text-left`}>
            <img src="/manus-storage/silure_supplementaire_3163d6ac.webp" alt="Silure - Galerie" className="w-full h-64 object-contain bg-slate-900 transition duration-300 group-hover:scale-[1.03]" />
          </button>

        </div>
      </section>

      {lightboxMedia && (
        <div
          className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxMedia.alt}
          onClick={() => setLightboxMedia(null)}
        >
          <button type="button" onClick={() => setLightboxMedia(null)} aria-label="Fermer l’agrandissement" className="absolute right-4 top-4 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20">
            <X className="h-6 w-6" />
          </button>
          <div className="max-h-[90vh] max-w-6xl overflow-hidden rounded-2xl border border-white/20 bg-slate-900 shadow-2xl" onClick={(event) => event.stopPropagation()}>
            {lightboxMedia.type === 'video' ? (
              <video src={lightboxMedia.src} controls autoPlay playsInline className="max-h-[85vh] max-w-[92vw] object-contain" />
            ) : (
              <img src={lightboxMedia.src} alt={lightboxMedia.alt} className="max-h-[85vh] max-w-[92vw] object-contain" />
            )}
          </div>
        </div>
      )}

      {/* About Section */}
      <section id="about" className="max-w-6xl mx-auto px-4 py-20">
        <div className="mb-12 max-w-3xl">
          <p className="text-amber-300 text-sm font-bold uppercase tracking-[0.25em] mb-3">L’histoire derrière Pandore</p>
          <h2 className="text-5xl font-black text-white mb-5 drop-shadow-lg">A propos de Pandore</h2>
          <p className="text-slate-300 text-lg leading-relaxed">Une aventure entrepreneuriale née d’un parcours en sciences de gestion et d’une passion profonde pour la pisciculture.</p>
        </div>
        <div className="max-w-4xl rounded-3xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 shadow-xl p-8 md:p-10">
          <h3 className="text-2xl font-bold text-white mb-5">Une vision portée par Gaoussou DIAKITE</h3>
          <p className="text-slate-300 text-lg leading-relaxed mb-5">Diplômé en sciences de gestion, Gaoussou DIAKITE met ses compétences au service d’un projet concret, local et ambitieux. Sa passion pour l’entrepreneuriat l’a conduit à créer Pandore, une activité dédiée au silure frais et fumé à Bamako.</p>
          <p className="text-slate-300 text-lg leading-relaxed mb-5">Son parcours de gestionnaire l’aide à structurer chaque étape : qualité des produits, organisation des commandes, relation avec les clients et développement d’un service fiable pour les familles et les restaurants.</p>
          <p className="text-slate-300 text-lg leading-relaxed">À travers Pandore, l’objectif est de valoriser la pisciculture et le savoir-faire local, tout en rendant le silure frais et fumé simple à commander et agréable à partager.</p>
          <div className="mt-8 pt-6 border-t border-teal-400/20 flex flex-wrap items-center justify-between gap-4">
            <div><p className="text-teal-300 text-sm font-bold uppercase tracking-[0.2em] mb-2">Implantation</p><p className="text-slate-200">Kalaban Coura ACI, Bamako</p></div>
            <p className="text-amber-300 font-semibold">Gestion • Entrepreneuriat • Pisciculture</p>
          </div>
        </div>
      </section>

      {/* Owner Section - PROMINENT */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-amber-950/40 via-orange-900/30 to-teal-950/40"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/15 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-orange-500/15 rounded-full blur-3xl"></div>
        
        <div className="relative max-w-6xl mx-auto px-4">
          <h2 className="text-5xl font-black text-white mb-16 text-center drop-shadow-lg">Rencontrez le propriétaire</h2>
          
          <div className="grid md:grid-cols-2 gap-16 items-center">
            {/* Owner Photo - Large and Prominent */}
            <div className="flex justify-center">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-amber-500/30 to-orange-500/30 rounded-3xl blur-2xl"></div>
                <img 
                  src="/manus-storage/gaoussou-gestionnaire-pisciculture_c2d96dbe.png"
                  alt="Gaoussou DIAKITE, propriétaire et gestionnaire de Pandore"
                  className="relative w-full max-w-sm rounded-3xl shadow-2xl border-4 border-amber-500/50 hover:border-amber-400/80 transition"
                />
              </div>
            </div>
            
            {/* Owner Info */}
            <div className="space-y-8">
              <div>
                <h3 className="text-4xl font-black text-white mb-4 drop-shadow-lg">Votre partenaire de confiance</h3>
                <p className="text-slate-200 text-lg leading-relaxed mb-6">Je suis le propriétaire de Pandore, passionné par la qualité et l'excellence. Depuis le début, mon objectif est de fournir du silure frais et fumé de la meilleure qualité à Bamako, avec un service client exemplaire et une livraison fiable.</p>
                
                <div className="space-y-4">
                  <div className="p-5 rounded-xl bg-gradient-to-r from-amber-900/40 to-orange-900/40 border border-amber-400/60 backdrop-blur-sm">
                    <p className="text-amber-200 font-bold mb-2">🎯 Ma vision</p>
                    <p className="text-slate-200">Devenir le fournisseur de silure de référence à Bamako, reconnu pour la qualité, la fiabilité et le service client.</p>
                  </div>
                  
                  <div className="p-5 rounded-xl bg-gradient-to-r from-teal-900/40 to-cyan-900/40 border border-teal-400/60 backdrop-blur-sm">
                    <p className="text-teal-200 font-bold mb-2">💪 Mon engagement</p>
                    <p className="text-slate-200">Chaque silure est sélectionné avec soin, préparé avec passion, et livré avec le sourire. Votre satisfaction est ma priorité.</p>
                  </div>
                </div>
              </div>
              
              <div className="flex gap-4">
                <a href="https://wa.me/22375644945" target="_blank" rel="noopener noreferrer" className="flex-1 px-6 py-4 rounded-xl bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold transition transform hover:scale-105 shadow-lg flex items-center justify-center gap-2">
                  <MessageCircle className="w-5 h-5" />
                  Contactez-moi
                </a>
                <button onClick={() => openNewOrder()} className="flex-1 px-6 py-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold transition transform hover:scale-105 shadow-lg">
                  Commander
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Smoking Process Video Section */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <h2 className="text-5xl font-black text-white mb-12 text-center drop-shadow-lg">Notre processus de fumage</h2>
        <div className="rounded-3xl overflow-hidden shadow-2xl border-4 border-amber-500/50">
          <video 
            src="/manus-storage/smoking_process_9b69938b.mp4"
            controls
            className="w-full h-96 object-cover bg-slate-900"
          />
        </div>
      </section>

      {/* Blog Section */}
      <section id="blog" className="max-w-6xl mx-auto px-4 py-20">
        <h2 className="text-5xl font-black text-white mb-16 text-center drop-shadow-lg">Blog & Actualités</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {blogArticles.map(article => (
            <div key={article.id} className="rounded-2xl overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 hover:border-amber-500/50 transition shadow-xl hover:shadow-2xl">
              <div className="p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-400 bg-amber-900/40 px-3 py-1 rounded-full">{article.category}</span>
                  <span className="text-xs text-slate-400">{article.date}</span>
                </div>
                <h3 className="text-xl font-bold text-white">{article.title}</h3>
                <p className="text-slate-300 text-sm">{article.excerpt}</p>
                <button className="text-amber-400 hover:text-amber-300 font-semibold transition">Lire plus →</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <h2 className="text-5xl font-black text-white mb-16 text-center drop-shadow-lg">Témoignages clients</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, idx) => (
            <div key={idx} className="rounded-2xl p-8 bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 hover:border-amber-500/50 transition shadow-xl hover:shadow-2xl">
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-slate-300 mb-6 italic">"{testimonial.text}"</p>
              <div>
                <p className="text-white font-bold">{testimonial.name}</p>
                <p className="text-slate-400 text-sm">{testimonial.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <div className="rounded-3xl p-12 bg-gradient-to-r from-amber-900/50 to-orange-900/50 border-2 border-amber-500/50 backdrop-blur-sm shadow-2xl">
          <h2 className="text-4xl font-black text-white mb-6 text-center drop-shadow-lg">Restez informé</h2>
          <p className="text-slate-200 text-center mb-8 text-lg">Abonnez-vous à notre newsletter pour recevoir nos recettes, promotions et actualités.</p>
          <div className="flex gap-3 max-w-md mx-auto">
            <input 
              type="email"
              placeholder="Votre email"
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              className="flex-1 px-6 py-3 rounded-lg bg-slate-900/50 border border-slate-700 text-white placeholder-slate-400 focus:outline-none focus:border-amber-500"
            />
            <button 
              onClick={handleNewsletterSubscribe}
              className="px-8 py-3 rounded-lg bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold transition transform hover:scale-105 shadow-lg"
            >
              S'abonner
            </button>
          </div>
          {newsletterSubscribed && (
            <p className="text-teal-300 text-sm mt-4 text-center">✓ Merci ! Vous êtes maintenant abonné à notre newsletter.</p>
          )}
        </div>
      </section>

      {/* Product Detail Modal */}
      {showProductDetail && selectedProduct && productDetails[selectedProduct] && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl border border-slate-700 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 flex items-center justify-between p-6 border-b border-slate-700 bg-slate-900">
              <h2 className="text-2xl font-bold text-white">{productDetails[selectedProduct].name}</h2>
              <button onClick={() => setShowProductDetail(false)} aria-label="Fermer les détails du produit" className="text-slate-400 hover:text-white transition">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div>
                <p className="text-slate-300">{productDetails[selectedProduct].description}</p>
              </div>
              
              <div>
                <h3 className="text-xl font-bold text-teal-400 mb-4">Recettes inspirées d'Afrique</h3>
                <div className="space-y-3">
                  {productDetails[selectedProduct].recipes.map((recipe, idx) => (
                    <div key={idx} className="p-4 rounded-lg bg-slate-800 border border-slate-700">
                      <p className="text-white text-sm">{recipe}</p>
                    </div>
                  ))}
                </div>
              </div>
              
              <div>
                <h3 className="text-xl font-bold text-amber-400 mb-4">Conseils de cuisson</h3>
                <div className="space-y-2">
                  {productDetails[selectedProduct].cookingTips.map((tip, idx) => (
                    <div key={idx} className="flex gap-3 items-start">
                      <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                      <p className="text-slate-300 text-sm">{tip}</p>
                    </div>
                  ))}
                </div>
              </div>
              
              <button 
                onClick={() => setShowProductDetail(false)}
                className="w-full px-6 py-3 rounded-lg bg-teal-500 hover:bg-teal-600 text-white font-semibold transition"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cart Modal */}
      {showCart && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-end">
          <div className="bg-slate-900 w-full md:w-96 h-full overflow-y-auto border-l border-slate-700 shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between p-6 border-b border-slate-700 bg-slate-900">
              <h2 className="text-2xl font-bold text-white">Panier</h2>
              <button onClick={() => setShowCart(false)} aria-label="Fermer le panier" className="text-slate-400 hover:text-white transition">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              {cart.length === 0 ? (
                <p className="text-slate-400 text-center py-8">Votre panier est vide</p>
              ) : (
                <>
                  <div className="space-y-4">
                    {cart.map(item => (
                      <div key={item.id} className="p-4 rounded-lg bg-slate-800 border border-slate-700">
                        <div className="flex justify-between items-start mb-3">
                          <h3 className="text-white font-semibold">{item.name}</h3>
                          <button onClick={() => removeFromCart(item.id)} className="text-red-400 hover:text-red-300">
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex items-center gap-2 mb-2">
                          <button onClick={() => updateCartQuantity(item.id, item.quantity - 1)} className="px-2 py-1 rounded bg-slate-700 hover:bg-slate-600 text-white text-sm">-</button>
                          <span className="text-white flex-1 text-center">{item.quantity}</span>
                          <button onClick={() => updateCartQuantity(item.id, item.quantity + 1)} className="px-2 py-1 rounded bg-slate-700 hover:bg-slate-600 text-white text-sm">+</button>
                        </div>
                        <p className="text-teal-400 font-bold">{item.price * item.quantity} FCFA</p>
                      </div>
                    ))}
                  </div>
                  
                  <div className="border-t border-slate-700 pt-6 space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-slate-300">
                        <span>Sous-total produits:</span>
                        <span>{getCartSubtotal().toLocaleString('fr-FR')} FCFA</span>
                      </div>
                      <div className="flex justify-between text-slate-300">
                        <span>Livraison Bamako:</span>
                        <span>{getCartShipping().toLocaleString('fr-FR')} FCFA</span>
                      </div>
                      {appliedPromo && (
                        <div className="flex justify-between text-green-400">
                          <span>Réduction ({appliedPromo.code}):</span>
                          <span>-{getDiscountAmount()} FCFA</span>
                        </div>
                      )}
                      <div className="flex justify-between text-white font-bold text-lg pt-2 border-t border-slate-700">
                        <span>Total:</span>
                        <span>{getCartTotal()} FCFA</span>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <input 
                          type="text"
                          placeholder="Code promo"
                          value={promoCode}
                          onChange={(e) => setPromoCode(e.target.value)}
                          className="flex-1 px-3 py-2 rounded bg-slate-800 border border-slate-700 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-amber-500"
                        />
                        <button onClick={applyPromoCode} className="px-3 py-2 rounded bg-amber-500 hover:bg-amber-600 text-white font-semibold text-sm transition">Appliquer</button>
                      </div>
                      {appliedPromo && (
                        <button onClick={removePromoCode} className="text-sm text-red-400 hover:text-red-300">Retirer le code promo</button>
                      )}
                    </div>
                    
                    <button onClick={openNewOrder} className="w-full px-6 py-3 rounded-lg bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold transition">
                      Ouvrir la fiche de commande
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Order Form Modal */}
      {showOrderForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 rounded-2xl border border-slate-700 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between p-6 border-b border-slate-700 bg-slate-900">
              <div>
                <h2 className="text-2xl font-bold text-white">Fiche de commande Pandore</h2>
                <p className="mt-1 text-sm text-slate-400">Renseignez votre commande et vos coordonnées pour préparer la livraison.</p>
              </div>
              <button onClick={() => { setShowOrderForm(false); resetOrderForm(); }} aria-label="Fermer le formulaire de commande" className="text-slate-400 hover:text-white transition">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-white font-semibold mb-2">Silure frais (kg)</label>
                  <input 
                    type="number"
                    min="0"
                    disabled={orderSaved}
                    value={orderData.freshFish}
                    onChange={(e) => setOrderData({...orderData, freshFish: parseInt(e.target.value) || 0})}
                    className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-teal-500 disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-white font-semibold mb-2">Silure fumé 500g</label>
                  <input 
                    type="number"
                    min="0"
                    disabled={orderSaved}
                    value={orderData.smokedFish500g}
                    onChange={(e) => setOrderData({...orderData, smokedFish500g: parseInt(e.target.value) || 0})}
                    className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-amber-500 disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-white font-semibold mb-2">Silure fumé 1kg</label>
                  <input 
                    type="number"
                    min="0"
                    disabled={orderSaved}
                    value={orderData.smokedFish1kg}
                    onChange={(e) => setOrderData({...orderData, smokedFish1kg: parseInt(e.target.value) || 0})}
                    className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-amber-500 disabled:opacity-50"
                  />
                </div>
              </div>
              
              <div className="border-t border-slate-700 pt-6 space-y-4">
                <div className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="font-bold text-white">Commande {orderNumber}</span>
                    <span className="text-xs text-slate-400">Modifiable avant validation</span>
                  </div>
                  <div className="space-y-2">
                    {[
                      { field: 'freshFish' as const, label: 'Silure frais (kg)', quantity: orderData.freshFish },
                      { field: 'smokedFish500g' as const, label: 'Silure fumé 500 g', quantity: orderData.smokedFish500g },
                      { field: 'smokedFish1kg' as const, label: 'Silure fumé 1 kg', quantity: orderData.smokedFish1kg },
                    ].filter((item) => item.quantity > 0).map((item) => (
                      <div key={item.field} className="flex items-center justify-between gap-3 rounded-lg bg-slate-900/60 px-3 py-2 text-sm">
                        <span className="text-slate-200">{item.label} × {item.quantity}</span>
                        {!orderSaved && <button type="button" onClick={() => removeOrderItem(item.field)} className="text-red-300 transition hover:text-red-200">Retirer</button>}
                      </div>
                    ))}
                    {getOrderProductsTotal() === 0 && <p className="text-sm text-slate-400">Aucun article sélectionné pour le moment.</p>}
                  </div>
                </div>
                <div className="rounded-xl border border-teal-500/30 bg-teal-950/30 p-4">
                  <div className="flex items-center justify-between text-sm text-slate-300"><span>Sous-total produits</span><span>{getOrderProductsTotal().toLocaleString('fr-FR')} FCFA</span></div>
                  <div className="mt-2 flex items-center justify-between text-sm text-slate-300"><span>Livraison Bamako</span><span>{getOrderProductsTotal() > 0 ? '2 000' : '0'} FCFA</span></div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-700 pt-3 text-lg font-bold text-white"><span>Total estimé</span><span className="text-amber-300">{getOrderTotal().toLocaleString('fr-FR')} FCFA</span></div>
                  <p className="mt-2 text-xs text-slate-400">Le montant final peut varier pour les zones hors Bamako-ville.</p>
                </div>
                <div>
                  <label className="block text-white font-semibold mb-2">Nom</label>
                  <input 
                    type="text"
                    disabled={orderSaved}
                    value={orderData.name}
                    onChange={(e) => setOrderData({...orderData, name: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-teal-500 disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-white font-semibold mb-2">Téléphone</label>
                  <input 
                    type="tel"
                    disabled={orderSaved}
                    value={orderData.phone}
                    onChange={(e) => setOrderData({...orderData, phone: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-teal-500 disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-white font-semibold mb-2">Adresse de livraison</label>
                  <input 
                    type="text"
                    disabled={orderSaved}
                    value={orderData.address}
                    onChange={(e) => setOrderData({...orderData, address: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-teal-500 disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-white font-semibold mb-2">Créneau de livraison</label>
                  <select 
                    disabled={orderSaved}
                    value={orderData.deliveryTime}
                    onChange={(e) => setOrderData({...orderData, deliveryTime: e.target.value})}
                    className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-white focus:outline-none focus:border-teal-500 disabled:opacity-50"
                  >
                    <option value="morning">9h - 13h</option>
                    <option value="afternoon">15h - 19h</option>
                  </select>
                </div>
              </div>
              
              {!orderValidated ? (
                <button type="button" onClick={validateOrder} disabled={createOrder.isPending} className="w-full px-6 py-4 rounded-lg bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 disabled:cursor-wait disabled:opacity-70 text-white font-bold transition text-lg flex items-center justify-center gap-2 shadow-lg">
                  <CheckCircle className="w-6 h-6" />
                  {createOrder.isPending ? 'Enregistrement en cours…' : 'Valider et enregistrer la fiche'}
                </button>
              ) : (
                <div className="space-y-3">
                  <div className="rounded-xl border border-green-400/40 bg-green-950/30 p-4 text-green-100" role="status" aria-live="polite">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="mt-0.5 h-6 w-6 shrink-0 text-green-300" />
                      <div><p className="font-bold">Commande {orderNumber} enregistrée</p><p className="mt-1 text-sm text-green-100/80">Choisissez un canal pour transmettre votre fiche.</p></div>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <button type="button" onClick={() => handleSendOrder('whatsapp')} className="w-full px-5 py-4 rounded-lg bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold transition flex items-center justify-center gap-2 shadow-lg"><MessageCircle className="w-5 h-5" /> WhatsApp</button>
                    <button type="button" onClick={() => handleSendOrder('snapchat')} className="w-full px-5 py-4 rounded-lg bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-300 hover:to-amber-400 text-slate-950 font-bold transition flex items-center justify-center gap-2 shadow-lg"><Ghost className="w-5 h-5" /> Snapchat</button>
                  </div>
                  {orderSubmitted && <p className="text-center text-sm font-semibold text-emerald-300">Votre canal de contact a été ouvert. Merci pour votre commande.</p>}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-6 right-6 z-[100] px-6 py-4 rounded-lg shadow-lg flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300 ${
          toast.type === 'success' 
            ? 'bg-green-500 text-white' 
            : 'bg-red-500 text-white'
        }`}>
          <CheckCircle className="w-5 h-5" />
          <span className="font-semibold">{toast.message}</span>
        </div>
      )}

      <section id="delivery" className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border border-teal-500/30 bg-teal-950/30 p-6"><TruckIcon className="mb-3 h-7 w-7 text-teal-300" /><h3 className="font-bold text-white">Livraison claire</h3><p className="mt-2 text-sm leading-relaxed text-slate-300">Bamako-ville : 2 000 FCFA. Pour les autres zones, écrivez-nous sur WhatsApp pour confirmer la disponibilité.</p></div>
          <div className="rounded-2xl border border-amber-500/30 bg-amber-950/30 p-6"><DollarIcon className="mb-3 h-7 w-7 text-amber-300" /><h3 className="font-bold text-white">Paiement flexible</h3><p className="mt-2 text-sm leading-relaxed text-slate-300">Orange Money, Sama Money ou espèces à la livraison. Le total est affiché avant l’envoi.</p></div>
          <div className="rounded-2xl border border-cyan-500/30 bg-cyan-950/30 p-6"><Clock className="mb-3 h-7 w-7 text-cyan-300" /><h3 className="font-bold text-white">Créneaux pratiques</h3><p className="mt-2 text-sm leading-relaxed text-slate-300">Choisissez 9h–13h ou 15h–19h dans le formulaire de commande.</p></div>
        </div>
      </section>

      <section id="contact" className="max-w-6xl mx-auto px-4 py-12">
        <div className="flex flex-col gap-6 rounded-3xl border border-slate-700 bg-slate-900/80 p-8 md:flex-row md:items-center md:justify-between">
          <div><p className="text-sm font-bold uppercase tracking-[0.2em] text-amber-300">Besoin d’aide ?</p><h2 className="mt-2 text-3xl font-black text-white">Parlons de votre prochaine commande.</h2><p className="mt-3 text-slate-300">Kalaban Coura ACI, Bamako · +223 75 64 49 45</p><div className="mt-4 flex flex-wrap gap-3"><a href="mailto:lefagaoussou@gmail.com" className="inline-flex items-center gap-2 rounded-lg border border-slate-600 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:border-amber-400 hover:text-amber-300"><Mail className="h-4 w-4" /> lefagaoussou@gmail.com</a><a href="https://www.snapchat.com/add/lefagaoussou2020" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-yellow-500/50 px-3 py-2 text-sm font-semibold text-yellow-200 transition hover:bg-yellow-400/10"><Ghost className="h-4 w-4" /> Snapchat</a></div></div>
          <a href="https://wa.me/22375644945" target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-500 px-6 py-4 font-bold text-white transition hover:bg-green-600"><MessageCircle className="h-5 w-5" /> Écrire sur WhatsApp</a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-700 bg-gradient-to-r from-slate-950 to-slate-900 mt-20 shadow-2xl">
        <div className="max-w-6xl mx-auto px-4 py-16">
          <div className="grid md:grid-cols-4 gap-8 mb-12">
            <div>
              <h3 className="text-white font-bold mb-4">Pandore</h3>
              <p className="text-slate-400 text-sm">Silure frais et fumé de qualité premium à Bamako.</p>
            </div>
            <div>
              <h3 className="text-white font-bold mb-4">Produits</h3>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li><a href="#products" className="hover:text-amber-400 transition">Silure frais</a></li>
                <li><a href="#products" className="hover:text-amber-400 transition">Silure fumé 500g</a></li>
                <li><a href="#products" className="hover:text-amber-400 transition">Silure fumé 1kg</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-bold mb-4">Informations</h3>
              <ul className="space-y-2 text-slate-400 text-sm">
                <li><a href="#about" className="hover:text-amber-400 transition">À propos</a></li>
                <li><a href="#blog" className="hover:text-amber-400 transition">Blog</a></li>
                <li><a href="#contact" className="hover:text-amber-400 transition">Contact</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-bold mb-4">Contact</h3>
              <ul className="space-y-3 text-slate-400 text-sm">
                <li className="flex items-center gap-2"><Phone className="w-4 h-4" /> <a href="tel:+22375644945" className="hover:text-amber-300">+223 75 64 49 45</a></li>
                <li className="flex items-center gap-2"><Mail className="w-4 h-4" /> <a href="mailto:lefagaoussou@gmail.com" className="hover:text-amber-300">lefagaoussou@gmail.com</a></li>
                <li className="flex items-center gap-2"><Ghost className="w-4 h-4" /> <a href="https://www.snapchat.com/add/lefagaoussou2020" target="_blank" rel="noopener noreferrer" className="hover:text-amber-300">@lefagaoussou2020</a></li>
                <li className="flex items-center gap-2"><MapPin className="w-4 h-4" /> Kalaban Coura ACI, Bamako</li>
              </ul>
            </div>
          </div>
          
          <div className="p-6 rounded-lg bg-slate-900 border border-slate-700 text-center">
            <p className="text-white font-semibold mb-2">Pandore</p>
            <p className="text-slate-400 text-sm">
              Silure frais et fumé à Bamako.<br />
              Commande 7 jours sur 7 • Paiement mobile • Livraison Bamako et autres zones sur demande.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Helper Components
function CheckIcon(props: any) {
  return (
    <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
  );
}

function DollarIcon(props: any) {
  return (
    <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function TruckIcon(props: any) {
  return (
    <svg {...props} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
    </svg>
  );
}
