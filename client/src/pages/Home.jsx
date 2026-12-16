import Hero from '../components/home/Hero.jsx';
import Promos from '../components/home/Promos.jsx';
import About from '../components/home/About.jsx';
import Menus from '../components/home/Menus.jsx';
import Italian from '../components/home/Italian.jsx';
import Grill from '../components/home/Grill.jsx';
import Kids from '../components/home/Kids.jsx';
import Origin from '../components/home/Origin.jsx';
import Suppliers from '../components/home/Suppliers.jsx';
import Terranea from '../components/home/Terranea.jsx';
import Special from '../components/home/Special.jsx';
import How from '../components/home/How.jsx';
import Community from '../components/home/Community.jsx';
import Contact from '../components/home/Contact.jsx';

export default function Home() {
  return (
    <main>
      <Hero />
      <Promos />
      <About />
      <Menus />
      <Italian />
      <Grill />
      <Kids />
      <Special />
      <Origin />
      <Suppliers />
      <Terranea />
      <How />
      <Community />
      <Contact />
    </main>
  );
}
