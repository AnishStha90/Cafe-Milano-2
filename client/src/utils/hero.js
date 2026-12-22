// The home hero photo layout is chosen in admin (Website content > Home: hero).

/** Full-screen layout; also used while the content is still loading. */
export const isFullHero = (home) => home?.heroLayout !== 'right-side';

/** True once there is a full-screen photo behind the hero text and the header. */
export const heroOverPhoto = (home) => Boolean(home?.heroImage) && isFullHero(home);
