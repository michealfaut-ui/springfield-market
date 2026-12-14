// Données de démonstration (catégories et produits) — modifiables/supprimables
// depuis le Dashboard. Les illustrations sont des créations originales.
export const seedCategories = [
  { slug: 'gourmandises', name: 'Gourmandises', emoji: '🍩', color: '#FF7EB6', position: 1 },
  { slug: 'boissons', name: 'Boissons', emoji: '🥤', color: '#4FC3F7', position: 2 },
  { slug: 'vetements', name: 'Vêtements', emoji: '👕', color: '#FF8A1F', position: 3 },
  { slug: 'maison', name: 'Maison & Déco', emoji: '🏠', color: '#7ED957', position: 4 },
  { slug: 'jouets', name: 'Jouets & Loisirs', emoji: '🛹', color: '#B388FF', position: 5 },
];

export const seedProducts = [
  { slug: 'donut-geant-rose', name: 'Donut Géant Glaçage Rose', cat: 'gourmandises', price: 4.9, compare_price: 6.5, stock: 120, featured: true,
    images: ['/demo/donut.svg'], description: 'Le donut XXL qui fait saliver toute la ville ! Pâte moelleuse, glaçage rose fondant et vermicelles multicolores. Mmmh… irrésistible.' },
  { slug: 'boite-12-donuts', name: 'Boîte de 12 Donuts Assortis', cat: 'gourmandises', price: 19.9, compare_price: null, stock: 40, featured: true,
    images: ['/demo/donut-box.svg', '/demo/donut.svg'], description: 'Une douzaine de donuts pour partager… ou pas. Assortiment de glaçages : rose, chocolat, vanille et caramel.' },
  { slug: 'soda-petillant', name: 'Soda Pétillant Bleu Ciel', cat: 'boissons', price: 2.5, compare_price: null, stock: 200, featured: true,
    images: ['/demo/soda.svg'], description: 'Des bulles, encore des bulles ! Un soda rafraîchissant au goût de myrtille et de bonne humeur.' },
  { slug: 'slush-glace', name: 'Slush Glacé Arc-en-ciel', cat: 'boissons', price: 3.9, compare_price: null, stock: 80, featured: false,
    images: ['/demo/slush.svg'], description: 'Boisson glacée pilée aux couleurs flashy. Attention au célèbre « mal de crâne glacé » !' },
  { slug: 'tshirt-springfield', name: 'T-shirt « Bienvenue à Springfield »', cat: 'vetements', price: 24.9, compare_price: 29.9, stock: 35, featured: true,
    images: ['/demo/tshirt.svg'], description: 'T-shirt 100 % coton, coupe unisexe, imprimé cartoon nuages et ciel bleu. Disponible du S au XXL.' },
  { slug: 'casquette-orange', name: 'Casquette Orange Vif', cat: 'vetements', price: 17.5, compare_price: null, stock: 25, featured: false,
    images: ['/demo/cap.svg'], description: 'La casquette qui se voit de loin. Visière courbée, réglable, brodée du logo SPRINGFIELD MARKET.' },
  { slug: 'mug-matin-difficile', name: 'Mug « Matin Difficile »', cat: 'maison', price: 12.9, compare_price: null, stock: 60, featured: true,
    images: ['/demo/mug.svg'], description: 'Pour le café des lundis qui piquent. Céramique 350 ml, passe au lave-vaisselle.' },
  { slug: 'canape-coussin', name: 'Coussin Canapé Familial', cat: 'maison', price: 22.0, compare_price: null, stock: 18, featured: false,
    images: ['/demo/cushion.svg'], description: 'Le coussin idéal pour le canapé du salon, devant la télé, en famille. Housse lavable.' },
  { slug: 'skate-cartoon', name: 'Skateboard Cartoon', cat: 'jouets', price: 59.0, compare_price: 69.0, stock: 10, featured: true,
    images: ['/demo/skate.svg'], description: 'Planche 7 plis érable, graphisme jaune éclatant. Pour filer à toute allure dans les rues de la ville.' },
  { slug: 'lance-pierre-mousse', name: 'Lance-Balles en Mousse', cat: 'jouets', price: 9.9, compare_price: null, stock: 0, featured: false,
    images: ['/demo/slingshot.svg'], description: 'Jouet inoffensif avec 6 balles en mousse. Pour les petits farceurs (et les grands).' },
];
