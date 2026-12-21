import { createFlexCarousel } from './FlexCarousel.js';

export const DOCTORS = [
  {
    src: 'static/brainshospital-com/dr-n-k-venkataramana.webp',
    alt: 'Dr. N K Venkataramana',
    title: 'Dr. N K Venkataramana',
    subtitle: 'Chief Neurosurgeon and Managing Director',
    link: 'Doctors.html#dr-nk-venkataramana'
  },
  {
    src: 'static/brainshospital-com/Dr-Sankalp.webp',
    alt: 'Dr. Sankalp C Aavarti',
    title: 'Dr. Sankalp C Aavarti',
    subtitle: 'Brain & Spine Tumours, Spine Injuries, Neurosurgical Emergencies',
    link: 'Doctors.html#dr-sankalp-c-aavarti'
  },
  {
    src: 'static/brainshospital-com/Dr-Arthi.webp',
    alt: 'Dr. Aarthi G',
    title: 'Dr. Aarthi G',
    subtitle: 'Paediatric ENT, Hearing, Nose & Sinus Problems',
    link: 'Doctors.html#dr-aarthi-g'
  },
  {
    src: 'static/brainshospital-com/Dr-Vijay-Reddy.webp',
    alt: 'Dr. Vijay Reddy',
    title: 'Dr. Vijay Reddy',
    subtitle: 'Anaesthesiology, Airway Management, Regional Blocks, Critical Care',
    link: 'Doctors.html#dr-vijay-reddy'
  },
  {
    src: 'static/brainshospital-com/Dr-Elwin-Jacob.webp',
    alt: 'Dr. Elwin Jacob',
    title: 'Dr. Elwin Jacob',
    subtitle: 'Neuroanaesthesia, Critical Care, Maxillofacial Anaesthesia',
    link: 'Doctors.html#dr-elwin-jacob'
  },
  {
    src: 'static/brainshospital-com/Dr-Raiya-Aimen.webp',
    alt: 'Dr. Raiya Aimen',
    title: 'Dr. Raiya Aimen',
    subtitle: 'Clinical Dietetics, Therapeutic Nutrition',
    link: 'Doctors.html#dr-raiya-aimen'
  },
  {
    src: 'static/brainshospital-com/Dr-Abhiraj-R.webp',
    alt: 'Dr. Abhiraj R',
    title: 'Dr. Abhiraj R',
    subtitle: 'Internal Medicine, Surgery, Neurology, Emergency Management',
    link: 'Doctors.html#dr-abhiraj-r'
  },
  {
    src: 'static/brainshospital-com/Dr-Jayanthi.webp',
    alt: 'Dr. Jayanthi Anandhi',
    title: 'Dr. Jayanthi Anandhi',
    subtitle: 'Duty Doctor, Patient Assessment & Coordinated Care',
    link: 'Doctors.html#dr-jayanthi-anandhi'
  },
  {
    src: 'static/brainshospital-com/Dr-Sinchana.webp',
    alt: 'Dr. Sinchana Bhagavan',
    title: 'Dr. Sinchana Bhagavan',
    subtitle: 'Anaesthesiology, Paediatric, Neuro, Obstetric & Trauma Anaesthesia',
    link: 'Doctors.html#dr-sinchana-bhagavan'
  },
  {
    src: 'static/brainshospital-com/Dr-Adharsh.webp',
    alt: 'Dr. Adharsh S',
    title: 'Dr. Adharsh S',
    subtitle: 'Neuroanaesthesia, Neuro Critical Care, Nerve Blocks',
    link: 'Doctors.html#dr-adharsh-s'
  },
  {
    src: 'static/brainshospital-com/Dr-Vishnudatha.webp',
    alt: 'Dr. Vishnudatha',
    title: 'Dr. Vishnudatha',
    subtitle: 'Duty Doctor, Clinical Assessment, Diagnosis & Patient Management',
    link: 'Doctors.html#dr-vishnudatha'
  },
  {
    src: 'static/brainshospital-com/Dr-Abhishek-Pandya.webp',
    alt: 'Dr. Abhishek Pandya',
    title: 'Dr. Abhishek Pandya',
    subtitle: 'Neurosurgeon, Cranial Surgery & Patient Management',
    link: 'Doctors.html#dr-abhishek-pandya'
  },
  {
    src: 'static/brainshospital-com/Dr-Geeta-Sundar.webp',
    alt: 'Dr. Geeta Sundar',
    title: 'Dr. Geeta Sundar',
    subtitle: 'Brain & Spine Surgery, Neurotrauma, Neurovascular & Neuro-oncology',
    link: 'Doctors.html#dr-geeta-sundar'
  },
  {
    src: 'static/brainshospital-com/Dr-Pavithra-V.webp',
    alt: 'Dr. Pavithra Venkateswaran',
    title: 'Dr. Pavithra Venkateswaran',
    subtitle: 'Neuroanaesthesia, Neuro Critical Care',
    link: 'Doctors.html#dr-pavithra-venkateswaran'
  },
  {
    src: 'static/brainshospital-com/dr-prahlada-n-b.webp',
    alt: 'Dr. Prahlada N.B',
    title: 'Dr. Prahlada N.B',
    subtitle: 'ENT, Head & Neck Surgery, Skull Base Surgery',
    link: 'Doctors.html#dr-prahlada-nb'
  },
  {
    src: 'static/brainshospital-com/Dr-Aswani-Baby.webp',
    alt: 'Mrs. Aswani Baby',
    title: 'Mrs. Aswani Baby',
    subtitle: 'Speech & Swallow Therapy, Audiology',
    link: 'Doctors.html#dr-aswani-baby'
  },
  {
    src: 'static/brainshospital-com/Dr-Pratap-Kumar.webp',
    alt: 'Dr. Pratap Kumar Pani',
    title: 'Dr. Pratap Kumar Pani',
    subtitle: 'Neurosurgery, Minimally Invasive Spine Surgery, Gamma Knife Surgery',
    link: 'Doctors.html#dr-pratap-kumar-pani'
  },
  {
    src: 'static/brainshospital-com/Dr-Joshy-E-V.webp',
    alt: 'Dr. Joshy E V',
    title: 'Dr. Joshy E V',
    subtitle: 'Neurology, Autoimmune Neurology, Stem-cell Therapy',
    link: 'Doctors.html#dr-joshy-ev'
  },
  {
    src: 'static/brainshospital-com/Dr-Harsha-K-J.webp',
    alt: 'Dr. Harsha K J',
    title: 'Dr. Harsha K J',
    subtitle: 'Neurosurgery, Stroke Treatment, Mechanical Thrombectomy, Aneurysm Coiling',
    link: 'Doctors.html#dr-harsha-kj'
  }
];

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('teamFlexCarousel');
  if (!container) return;

  const carousel = createFlexCarousel(container, {
    items: DOCTORS,
    preset: 'liquid',
    intro: 'rise',
    cardHeight: 0.52,
    gap: 16,
    radius: 14,
    squeeze: 0.2,
    focusOnClick: true,
    captions: true,
    autoplay: false,
    captureWheel: true, // Enables vertical mouse wheel & trackpad scrolling over carousel
    onSelect: (index, item) => {
      console.log('Selected specialist:', item.title);
    }
  });

  // Expose to window for external controls if needed
  window.teamFlexCarousel = carousel;

  // ----------------------------------------------------
  // Scroll Event Integration:
  // As the user scrolls the webpage past the Team section,
  // the cards glide dynamically through the 3D liquid lens!
  // ----------------------------------------------------
  let lastScrollY = window.scrollY;
  let scrollTicking = false;

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      window.requestAnimationFrame(() => {
        const rect = container.getBoundingClientRect();
        // Check if carousel is within viewport
        if (rect.bottom > 0 && rect.top < window.innerHeight) {
          const currentScrollY = window.scrollY;
          const diff = currentScrollY - lastScrollY;
          // Apply smooth delta when user scrolls the page
          if (Math.abs(diff) > 0 && Math.abs(diff) < 250) {
            carousel.scrollDelta(diff * 1.05);
          }
          lastScrollY = currentScrollY;
        } else {
          lastScrollY = window.scrollY;
        }
        scrollTicking = false;
      });
      scrollTicking = true;
    }
  }, { passive: true });
});
}
