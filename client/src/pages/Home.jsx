import Hero from '../components/home/Hero.jsx';
import Menus from '../components/home/Menus.jsx';
import Grill from '../components/home/Grill.jsx';
import Wines from '../components/home/Wines.jsx';
import How from '../components/home/How.jsx';
import Special from '../components/home/Special.jsx';
import Referral from '../components/home/Referral.jsx';
import Reviews from '../components/home/Reviews.jsx';
import Contact from '../components/home/Contact.jsx';

export default function Home() {
  return (
    <main>
      <Hero />
      <Menus />
      <Grill />
      <Wines />
      <How />
      <Special />
      <Referral />
      <Reviews />
      <Contact />
    </main>
  );
}
