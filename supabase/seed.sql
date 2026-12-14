-- =====================================================================
--  SPRINGFIELD MARKET — données de démonstration (FACULTATIF)
--  Ajoute 5 catégories et 10 produits d'exemple, modifiables ou supprimables
--  ensuite depuis le Dashboard. À exécuter APRÈS schema.sql.
-- =====================================================================

insert into public.categories (slug, name, emoji, color, position) values
  ('gourmandises', 'Gourmandises', '🍩', '#FF7EB6', 1),
  ('boissons', 'Boissons', '🥤', '#4FC3F7', 2),
  ('vetements', 'Vêtements', '👕', '#FF8A1F', 3),
  ('maison', 'Maison & Déco', '🏠', '#7ED957', 4),
  ('jouets', 'Jouets & Loisirs', '🛹', '#B388FF', 5)
on conflict (slug) do nothing;

insert into public.products (slug, name, description, price, compare_price, stock, category_id, images, is_active, is_featured)
select v.slug, v.name, v.description, v.price, v.compare_price, v.stock, c.id, v.images, true, v.featured
from (values
  ('donut-geant-rose', 'Donut Géant Glaçage Rose', 'Le donut XXL qui fait saliver toute la ville ! Pâte moelleuse, glaçage rose fondant et vermicelles multicolores. Mmmh… irrésistible.', 4.9::numeric, 6.5::numeric, 120, 'gourmandises', array['/demo/donut.svg']::text[], true),
  ('boite-12-donuts', 'Boîte de 12 Donuts Assortis', 'Une douzaine de donuts pour partager… ou pas. Assortiment de glaçages : rose, chocolat, vanille et caramel.', 19.9::numeric, null::numeric, 40, 'gourmandises', array['/demo/donut-box.svg', '/demo/donut.svg']::text[], true),
  ('soda-petillant', 'Soda Pétillant Bleu Ciel', 'Des bulles, encore des bulles ! Un soda rafraîchissant au goût de myrtille et de bonne humeur.', 2.5::numeric, null::numeric, 200, 'boissons', array['/demo/soda.svg']::text[], true),
  ('slush-glace', 'Slush Glacé Arc-en-ciel', 'Boisson glacée pilée aux couleurs flashy. Attention au célèbre « mal de crâne glacé » !', 3.9::numeric, null::numeric, 80, 'boissons', array['/demo/slush.svg']::text[], false),
  ('tshirt-springfield', 'T-shirt « Bienvenue à Springfield »', 'T-shirt 100 % coton, coupe unisexe, imprimé cartoon nuages et ciel bleu. Disponible du S au XXL.', 24.9::numeric, 29.9::numeric, 35, 'vetements', array['/demo/tshirt.svg']::text[], true),
  ('casquette-orange', 'Casquette Orange Vif', 'La casquette qui se voit de loin. Visière courbée, réglable, brodée du logo SPRINGFIELD MARKET.', 17.5::numeric, null::numeric, 25, 'vetements', array['/demo/cap.svg']::text[], false),
  ('mug-matin-difficile', 'Mug « Matin Difficile »', 'Pour le café des lundis qui piquent. Céramique 350 ml, passe au lave-vaisselle.', 12.9::numeric, null::numeric, 60, 'maison', array['/demo/mug.svg']::text[], true),
  ('canape-coussin', 'Coussin Canapé Familial', 'Le coussin idéal pour le canapé du salon, devant la télé, en famille. Housse lavable.', 22::numeric, null::numeric, 18, 'maison', array['/demo/cushion.svg']::text[], false),
  ('skate-cartoon', 'Skateboard Cartoon', 'Planche 7 plis érable, graphisme jaune éclatant. Pour filer à toute allure dans les rues de la ville.', 59::numeric, 69::numeric, 10, 'jouets', array['/demo/skate.svg']::text[], true),
  ('lance-pierre-mousse', 'Lance-Balles en Mousse', 'Jouet inoffensif avec 6 balles en mousse. Pour les petits farceurs (et les grands).', 9.9::numeric, null::numeric, 0, 'jouets', array['/demo/slingshot.svg']::text[], false)
) as v(slug, name, description, price, compare_price, stock, cat, images, featured)
left join public.categories c on c.slug = v.cat
on conflict (slug) do nothing;
