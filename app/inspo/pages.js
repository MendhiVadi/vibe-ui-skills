'use strict';

// The full landing pages, in the order they are shown. cover: which captured frame is the still picture (from 0).
// real: where the same kind of animation can be read about or seen. Opened and checked in January 2027.
window.INSPO_PAGES = [
  {
    "id": "wheel",
    "name": "Rotating wheel",
    "what": "Eight dishes ride a giant wheel. Each scroll step turns the next one to the top. For a restaurant.",
    "tags": "restaurant food circle rotate spin carousel menu",
    "cover": 4,
    "real": [
      {
        "label": "Eduard Bodak portfolio (Codrops)",
        "url": "https://tympanus.net/codrops/?p=96161",
        "note": "Cards arranged in a circle rotate as the page scrolls."
      }
    ]
  },
  {
    "id": "explode",
    "name": "Exploded view",
    "what": "Headphones come apart layer by layer as you scroll, then close up again. For a product.",
    "tags": "product hardware 3d exploded parts headphones apple",
    "cover": 4,
    "real": [
      {
        "label": "Apple AirPods Pro page (CSS-Tricks)",
        "url": "https://css-tricks.com/lets-make-one-of-those-fancy-scrolling-animations-used-on-apple-product-pages/",
        "note": "Scroll position picks frames of a product sequence drawn on canvas."
      },
      {
        "label": "Apple Vision Pro page (CSS-Tricks)",
        "url": "https://css-tricks.com/recreating-apples-vision-pro-animation-in-css/",
        "note": "Headset components rise apart in sequence while scrolling."
      },
      {
        "label": "iyO audio computer (Awwwards)",
        "url": "https://www.awwwards.com/iyo-case-study-selling-the-worlds-first-audio-computer.html",
        "note": "Scrolling separates the device hardware into a 3D exploded view."
      }
    ]
  },
  {
    "id": "sideways",
    "name": "Sideways journey",
    "what": "Scrolling down carries you along a coastline, through three days and nights. For an event.",
    "tags": "festival event horizontal scroll parallax illustration",
    "cover": 3,
    "real": [
      {
        "label": "MERSI Architecture (Codrops)",
        "url": "https://tympanus.net/codrops/2026/07/27/between-print-and-digital-the-making-of-mersis-website/",
        "note": "Pinned track moves horizontally as the visitor scrolls vertically."
      }
    ]
  },
  {
    "id": "stack",
    "name": "Stacked sheets",
    "what": "Each case study slides over the last and leaves a visible pile behind it. For an agency.",
    "tags": "agency studio sticky cards portfolio case study",
    "cover": 3,
    "real": [
      {
        "label": "Corey Ginnivan's site (CSS-Tricks)",
        "url": "https://css-tricks.com/stacked-cards-with-sticky-positioning-and-a-dash-of-sass/",
        "note": "Sticky cards pile on each other; article recreates the site."
      },
      {
        "label": "Horeca (Codrops)",
        "url": "https://tympanus.net/codrops/2026/06/10/building-horeca-advanced-motion-design-in-webflow-without-the-performance-trade-offs/",
        "note": "Sticky cards stack while rotating, scaling and fading."
      }
    ]
  },
  {
    "id": "zoom",
    "name": "Zoom through a window",
    "what": "You move through an arched window and out over the estuary. For a hotel.",
    "tags": "hotel travel mask zoom window landscape",
    "cover": 3,
    "real": [
      {
        "label": "Emotion Agency (Codrops)",
        "url": "https://tympanus.net/codrops/2026/12/18/emotion-agency/",
        "note": "Scrolling opens a window into the next scene, then fills screen."
      },
      {
        "label": "Tonami Komuro portfolio (Codrops)",
        "url": "https://tympanus.net/codrops/2026/12/30/tonami-komuro-portfolio/",
        "note": "Scroll carries you through wall openings into the next page."
      }
    ]
  },
  {
    "id": "assemble",
    "name": "Pieces become the product",
    "what": "Loose bits of interface fly in and lock together as one dashboard. For software.",
    "tags": "saas software dashboard assemble scatter ui",
    "cover": 3,
    "real": [
      {
        "label": "Trionn (Codrops)",
        "url": "https://tympanus.net/codrops/2026/07/15/the-architecture-behind-trionn-coordinating-gsap-three-js-lenis-and-web-audio/",
        "note": "Eleven photos fly in from off screen and settle on scroll."
      },
      {
        "label": "Stewart & Partners, via Codrops demo",
        "url": "https://tympanus.net/codrops/2024/09/18/exploration-of-on-scroll-layout-formations/",
        "note": "Pinned grid items form a layout; demo inspired by that site."
      }
    ]
  },
  {
    "id": "split",
    "name": "Split screen, opposite ways",
    "what": "Elevations rise while plans fall, and they meet at every project. For a portfolio.",
    "tags": "portfolio architect split opposite columns drawings",
    "cover": 3,
    "real": [
      {
        "label": "Empty State and Pandora (Qode)",
        "url": "https://qodeinteractive.com/magazine/split-screen-layout-in-use-best-examples/",
        "note": "Left and right halves travel in opposite directions on scroll."
      }
    ]
  },
  {
    "id": "tunnel",
    "name": "Flight through depth",
    "what": "Cards and waveforms rush past as the camera moves forward. For an AI tool.",
    "tags": "ai tool 3d tunnel depth fly z axis dark",
    "cover": 2,
    "real": [
      {
        "label": "Squarespace Browser History 2020 (Awwwards)",
        "url": "https://www.awwwards.com/case-study-browser-history-2020-by-squarespace.html",
        "note": "Depth-axis scroll flies through layered 2D artworks."
      },
      {
        "label": "197 Historias Ilustradas (Codrops)",
        "url": "https://tympanus.net/codrops/2026/12/21/197-historias-ilustradas/",
        "note": "404 page: scroll through a helix of illustrations into fog."
      }
    ]
  },
  {
    "id": "ring",
    "name": "Record ring",
    "what": "Twelve sleeves turn on a 3D ring that you can drag, throw and stop. For a shop.",
    "tags": "shop store carousel 3d ring drag music records",
    "cover": 3,
    "real": [
      {
        "label": "On-Scroll 3D Carousel (Codrops demo)",
        "url": "https://tympanus.net/codrops/2025/05/07/on-scroll-3d-carousel/",
        "note": "Demo only: panel carousel rotates in 3D with scroll."
      },
      {
        "label": "WebGL cylinder tutorial (Codrops demo)",
        "url": "https://tympanus.net/codrops/2025/11/19/how-to-build-cinematic-3d-scroll-experiences-with-gsap/",
        "note": "Demo only: image cylinder spins as you scroll."
      },
      {
        "label": "3D image tube (Codrops demo)",
        "url": "https://tympanus.net/codrops/2026/02/17/reactive-depth-building-a-scroll-driven-3d-image-tube-with-react-three-fiber/",
        "note": "Demo only: scroll-driven cylinder of images in React Three Fiber."
      }
    ]
  },
  {
    "id": "route",
    "name": "A route that draws itself",
    "what": "A bike rides the line down the page and the stops open as it arrives. For a delivery service.",
    "tags": "delivery courier svg path draw line map bike",
    "cover": 3,
    "real": [
      {
        "label": "Lemonade Giveback 2019 (DEV write-up)",
        "url": "https://dev.to/emilcheva/connect-sections-by-drawing-dashed-svg-paths-on-scroll-3bcb",
        "note": "Cited for paths drawn on scroll; same article cites NYT graphic."
      },
      {
        "label": "MindMarket (Awwwards)",
        "url": "https://www.awwwards.com/mindmarket-case-study.html",
        "note": "A thread draws itself down the homepage as you scroll."
      }
    ]
  },
  {
    "id": "words",
    "name": "Words that fill, a meadow that grows",
    "what": "A sentence inks in word by word while flowers come up under it. For a charity.",
    "tags": "charity nonprofit text reveal words flowers growth",
    "cover": 3,
    "real": [
      {
        "label": "Apple iPhone 14 Pro page (Webflow recreation)",
        "url": "https://webflow.com/made-in-webflow/website/gradient-text-scroll-effect",
        "note": "Gradient text fill on scroll, modeled on Apple's 2022 page."
      },
      {
        "label": "PX PUSH (Codrops)",
        "url": "https://tympanus.net/codrops/2026/08/07/the-department-is-open-building-the-px-push-website/",
        "note": "Title words appear individually in random order, scrubbed by scroll."
      }
    ]
  },
  {
    "id": "sky",
    "name": "Day turns to night",
    "what": "The sun sets, the stars come out and the constellations draw themselves. For an app.",
    "tags": "app mobile parallax night stars sky sunset",
    "cover": 3,
    "real": [
      {
        "label": "Pure CSS day to night (DEV demo)",
        "url": "https://dev.to/_artclick/build-a-scroll-driven-day-to-night-animation-using-pure-css-1o3p",
        "note": "Demo only: sky darkens, sun sets, moon and stars appear."
      },
      {
        "label": "GSAP day to night (DEV demo)",
        "url": "https://dev.to/toru/learning-gsap-with-a-day-to-night-scroll-animation-2j48",
        "note": "Demo only: sun and moon arc as sky changes color."
      }
    ]
  }
];
