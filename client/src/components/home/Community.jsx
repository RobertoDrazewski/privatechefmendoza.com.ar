import Referral from './Referral.jsx';
import Reviews from './Reviews.jsx';

/** Programa de recomendación y opiniones, lado a lado. */
export default function Community() {
  return (
    <section id="referral" className="sec wrap">
      <div className="duo">
        <Referral />
        <Reviews />
      </div>
    </section>
  );
}
