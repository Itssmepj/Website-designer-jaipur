// The owner's six service groups, in the order the home page shows them.
export interface Service {
  id: string;
  title: string;
  menu: string;   // one line for the nav dropdown
  blurb: string;  // card copy on the home page
  items: string[];
}

export const services: Service[] = [
  {
    id: 'web-development',
    title: 'Web Development',
    menu: 'Business sites, online stores and landing pages',
    blurb: 'Fast, mobile-first websites in WordPress or custom code, designed around one job: turning visitors into enquiries.',
    items: ['Business Website Development', 'E-commerce Websites', 'Landing Pages', 'Website Redesign & Maintenance'],
  },
  {
    id: 'seo',
    title: 'SEO Services',
    menu: 'On-page, technical and local SEO',
    blurb: 'We fix what holds your pages back and write for what people in Jaipur actually search.',
    items: ['On-Page SEO', 'Technical SEO', 'Local SEO', 'Website Ranking Optimization'],
  },
  {
    id: 'google-business-profile',
    title: 'Google Business Profile',
    menu: 'Show up on Google Maps nearby',
    blurb: 'A complete, active profile so you show up on Google Maps when customers nearby search.',
    items: ['Profile Setup & Optimization', 'Google Maps Visibility', 'Business Information Management', 'Review Management'],
  },
  {
    id: 'video-editing',
    title: 'Video Editing',
    menu: 'Promos, reels, shorts and event films',
    blurb: 'Edits that hold attention, from promo films to reels and shorts cut for every platform.',
    items: ['Promotional Videos', 'Reels & Shorts Editing', 'Business Videos', 'Event Videos'],
  },
  {
    id: 'social-media',
    title: 'Social Media Marketing',
    menu: 'Strategy, content and account management',
    blurb: 'Strategy, content and day-to-day handling, so your brand keeps showing up without you chasing it.',
    items: ['Social Media Strategy', 'Content Creation & Scheduling', 'Account Management', 'Audience Engagement', 'Social Media Growth'],
  },
  {
    id: 'graphic-design',
    title: 'Graphic Designing',
    menu: 'Creatives, visiting cards and posters',
    blurb: 'On-brand design for screens and print, ready to post or send to the printer.',
    items: ['Social Media Creatives', 'Visiting Cards', 'Invitation Videos & Posters', 'Promotional Posters & Banners'],
  },
];

export const faqs: { q: string; a: string }[] = [
  {
    q: 'How much does a website cost in Jaipur?',
    a: 'It depends on what the site needs to do: a one-page landing page costs less than a full e-commerce store. Tell us about your business and we send a fixed quote, so you know the full price before any work starts.',
  },
  {
    q: 'Do you build in WordPress or custom code?',
    a: 'Both. WordPress suits businesses that want to edit pages themselves. Custom-coded sites suit those who want the fastest load times and a design with no template limits. We recommend one after hearing how you will use the site.',
  },
  {
    q: 'How long does it take to build a website?',
    a: 'We agree a timeline in your quote, based on the number of pages and how ready your content is. A landing page is quicker than a multi-page business site or an online store.',
  },
  {
    q: 'Will my website show up on Google?',
    a: 'Every site we build gets the on-page basics: clean titles and descriptions, fast pages, a sitemap and Search Console setup. Ranking for competitive searches takes ongoing SEO work, which we also offer.',
  },
  {
    q: 'Can you set up and manage my Google Business Profile?',
    a: 'Yes. We set up or clean up your profile, add your services, photos and hours, and keep it active so you show up on Google Maps when people nearby search.',
  },
  {
    q: 'Do I own my website and domain?',
    a: 'Yes. The domain, the website files and the logins are yours. If you ever move to another team, you take everything with you.',
  },
  {
    q: 'Do you work with businesses outside Jaipur?',
    a: 'Yes. We are based in Jaipur and work with businesses across Rajasthan and India over calls and WhatsApp.',
  },
];
