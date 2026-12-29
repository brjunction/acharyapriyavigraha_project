import { bhavan } from "./data";
import { Bhavan } from "./bhavan";

/** Smṛti Bhavan: the house of remembrance of Śrīla Gurudeva. Everything in it comes from the archive, so what is
    added in the Studio takes its place on the walls, in the niches and in the lists by itself. */
export async function SmritiBhavan() { return <>
  {/* an address that names a view opens that view at once, without the entrance flashing by */}
  <script dangerouslySetInnerHTML={{ __html: 'if(/[?&]view=/.test(location.search)||location.hash)document.documentElement.classList.add("bh-direct")' }} />
  <Bhavan data={await bhavan()} />
</>; }
