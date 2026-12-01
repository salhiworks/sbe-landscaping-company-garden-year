// The words, photos and choices the owner edits in the dashboard
// (/admin/ → Website). Every field has a default, so the website is complete
// before anything is edited — and every default is true of any landscaping
// company in a temperate climate: no business name, no town, no claim (the
// demo's Ashlar-&-Rowan-and-Edinburgh words are in demo.ts). Bounded on
// purpose: the owner changes content, never the layout. Field ids are
// permanent — rename a label, never an id. See CUSTOMIZE.md.
import { defineSiteContent } from '@profitstudio/service-business-engine';
import { ACCENTS, DEFAULT_ACCENT } from './palette';

export const siteContent = defineSiteContent({
  sections: [
    {
      id: 'brand',
      label: 'Brand',
      description: 'Your logo and the accent colour of buttons and links. The business name, phone and email are in Settings.',
      fields: [
        { id: 'brand.logo', type: 'image', label: 'Logo', default: null, aspect: 'wide, transparent background', help: 'Optional. A wide PNG or WebP on a transparent background, at least 400 px wide. Without one, the business name is set as the wordmark.' },
        { id: 'brand.accent', type: 'color', label: 'Accent colour', default: DEFAULT_ACCENT, options: [...ACCENTS], help: 'Buttons and links. Every choice keeps text readable.' },
        { id: 'brand.descriptor', type: 'text', label: 'What you do, in a few words', default: 'Garden design & landscape', maxLength: 40, required: true, help: 'Shown under your name in the header.' },
      ],
    },
    {
      id: 'home',
      label: 'Home page — top',
      fields: [
        { id: 'home.eyebrow', type: 'text', label: 'Line above the headline', default: 'Garden design & landscape', maxLength: 60, help: 'For example your trade and your town.' },
        { id: 'home.headline', type: 'text', label: 'Headline', default: 'Gardens made *season by season.*', maxLength: 70, required: true, help: 'Put a word or two between *asterisks* to set them in italic.' },
        { id: 'home.intro', type: 'longText', label: 'Introduction', default: 'Garden design, stone terraces and paths, planting and lawns — planned around the year, built on proper foundations, and cared for while they settle in.', maxLength: 300 },
        { id: 'home.heroImage', type: 'image', label: 'Main photo', default: null, aspect: '2:1 landscape', help: 'Landscape, at least 2000 px wide: a garden of your own. Phones see the middle of it. Without one, the bundled demonstration photograph is shown.' },
        { id: 'home.primaryCta', type: 'text', label: 'Main button', default: 'Request a quote', maxLength: 30, required: true, help: 'Opens the request form.' },
        { id: 'home.secondaryLabel', type: 'text', label: 'Second link', default: 'See the gardens', maxLength: 30 },
        { id: 'home.secondaryLink', type: 'link', label: 'Second link goes to', default: '/projects/', allow: ['path', 'anchor'] },
      ],
    },
    {
      id: 'year',
      label: 'The Garden Year',
      description: 'The seasonal calendar on the home page: what each season is for, and the months each kind of work is best done. A guide for visitors, not a schedule — nothing here books anything.',
      fields: [
        { id: 'year.show', type: 'toggle', label: 'Show the Garden Year', default: true },
        { id: 'year.title', type: 'text', label: 'Title', default: 'The garden year', maxLength: 60 },
        { id: 'year.intro', type: 'longText', label: 'Introduction', default: 'Most garden work has a right time. Stone is best laid in dry months, bare-root trees and hedges go in while they are dormant, lawns are sown when the soil is warm and damp. This is the year we plan around.', maxLength: 400 },
        { id: 'year.winter', type: 'text', label: 'Winter: what it is for', default: 'Survey, design and plan. Plant bare-root trees and hedges.', maxLength: 90 },
        { id: 'year.spring', type: 'text', label: 'Spring: what it is for', default: 'Turf and sow lawns, plant borders, begin building.', maxLength: 90 },
        { id: 'year.summer', type: 'text', label: 'Summer: what it is for', default: 'Lay stone and build decks. Water, feed and tend.', maxLength: 90 },
        { id: 'year.autumn', type: 'text', label: 'Autumn: what it is for', default: 'Plant borders and bulbs, seed lawns, tidy for winter.', maxLength: 90 },
        {
          id: 'year.rows',
          type: 'list',
          label: 'Calendar rows',
          itemLabel: 'Kind of work',
          maxItems: 8,
          fields: [
            { id: 'work', type: 'text', label: 'Kind of work', default: '', maxLength: 50, required: true },
            { id: 'months', type: 'text', label: 'Best months', default: 'All year', maxLength: 40, required: true, help: 'Month names or ranges: “Mar–Oct”, “Nov–Mar”, “Mar–May, Sep–Oct”, “All year”.' },
            { id: 'link', type: 'link', label: 'Links to', default: '', allow: ['path'], help: 'Optional: the service page, e.g. /services/planting/. That page then shows this row too.' },
          ],
          default: [
            { work: 'Survey & design', months: 'All year', link: '/services/garden-design/' },
            { work: 'Terraces, paths & walls', months: 'Mar–Oct', link: '/services/hard-landscaping/' },
            { work: 'Trees & bare-root hedges', months: 'Nov–Mar', link: '/services/planting/' },
            { work: 'Borders & perennials', months: 'Mar–May, Sep–Oct', link: '/services/planting/' },
            { work: 'New lawns & meadows', months: 'Mar–May, Sep–Oct', link: '/services/lawns-meadows/' },
            { work: 'Decks, pergolas & lighting', months: 'Mar–Oct', link: '/services/outdoor-living/' },
            { work: 'Garden care', months: 'All year', link: '/services/garden-care/' },
          ],
        },
        { id: 'year.note', type: 'text', label: 'Small print', default: 'A general guide for a temperate garden. We confirm timing for your site when we reply.', maxLength: 140 },
      ],
    },
    {
      id: 'homeSections',
      label: 'Home page — sections',
      fields: [
        { id: 'home.servicesTitle', type: 'text', label: 'Services: title', default: 'What we make', maxLength: 60 },
        { id: 'home.servicesIntro', type: 'longText', label: 'Services: introduction', default: 'From a first sketch to the last plant, and the care that follows.', maxLength: 300 },
        { id: 'home.workTitle', type: 'text', label: 'Gardens: title', default: 'Gardens', maxLength: 60 },
        { id: 'home.workIntro', type: 'longText', label: 'Gardens: introduction', default: 'Terraces, borders, lawns and places to sit.', maxLength: 300 },
        { id: 'process.title', type: 'text', label: 'How a quote works: title', default: 'From a request to a garden', maxLength: 60 },
        {
          id: 'process.steps',
          type: 'list',
          label: 'How a quote works: steps',
          itemLabel: 'Step',
          maxItems: 5,
          fields: [
            { id: 'title', type: 'text', label: 'Step', default: '', maxLength: 60, required: true },
            { id: 'body', type: 'longText', label: 'Explanation', default: '', maxLength: 300 },
          ],
          default: [
            { title: 'You send a garden brief', body: 'A few minutes on what you would like, the kind of space and roughly when. It commits you to nothing.' },
            { title: 'We visit the garden', body: 'We reply to arrange a visit — to walk the site, look at levels, soil, light and access, and listen.' },
            { title: 'You receive a written quotation', body: 'The scope, the materials, the plants and the price, with the best time of year to do the work.' },
            { title: 'You decide', body: 'Work is booked only when you accept the quotation. Until then nothing is agreed and nothing is owed.' },
          ],
        },
        { id: 'home.closingTitle', type: 'text', label: 'Closing: title', default: 'Tell us about your garden.', maxLength: 60 },
        { id: 'home.closingBody', type: 'longText', label: 'Closing: text', default: 'A request is not a booking. It starts the conversation, and you decide once you have the quotation.', maxLength: 300 },
      ],
    },
    {
      id: 'about',
      label: 'About page',
      fields: [
        { id: 'about.title', type: 'text', label: 'Title', default: 'A small studio for gardens that last.', maxLength: 80, required: true },
        { id: 'about.intro', type: 'longText', label: 'Introduction', default: 'We design, build and plant gardens — town courtyards, family gardens and larger grounds — with one team from the first visit to the last plant.', maxLength: 400 },
        { id: 'about.body', type: 'longText', label: 'Text', default: 'A garden is the one part of a home that is never finished. We design for how it will look in five years as much as on the day we leave: structure that lasts, planting that suits the soil and the light, and room for it to grow.\n\nWe work with the seasons rather than against them, so some work waits for the right month. We would rather tell you that than plant a hedge in July.', maxLength: 2000 },
        { id: 'about.image', type: 'image', label: 'Photo', default: null, aspect: '4:3', help: 'Without one, the bundled demonstration photograph is shown.' },
        {
          id: 'about.principles',
          type: 'list',
          label: 'How we work',
          itemLabel: 'Principle',
          maxItems: 4,
          fields: [
            { id: 'title', type: 'text', label: 'Title', default: '', maxLength: 50, required: true },
            { id: 'body', type: 'longText', label: 'Text', default: '', maxLength: 300 },
          ],
          default: [
            { title: 'The site first', body: 'Levels, soil, drainage, light and wind decide what will thrive. We look before we draw.' },
            { title: 'The right month', body: 'Stone in the dry months, bare-root planting in the dormant season, lawns when the soil is warm.' },
            { title: 'Built to last', body: 'Proper foundations, honest materials and plants that suit the place — fewer replacements later.' },
          ],
        },
      ],
    },
    {
      id: 'areas',
      label: 'Service areas page',
      description: 'The list of areas itself is in Settings → Service areas.',
      fields: [
        { id: 'areas.title', type: 'text', label: 'Title', default: 'Where we work', maxLength: 60, required: true },
        { id: 'areas.intro', type: 'longText', label: 'Introduction', default: 'If your town is not listed, ask anyway — we will tell you straight away whether we can help.', maxLength: 400 },
        { id: 'areas.image', type: 'image', label: 'Photo', default: null, aspect: '21:9', help: 'Without one, the bundled demonstration photograph is shown.' },
      ],
    },
    {
      id: 'contact',
      label: 'Contact page',
      description: 'Your phone number, email and address are in Settings → Business details.',
      fields: [
        { id: 'contact.intro', type: 'longText', label: 'Introduction', default: 'The quickest way to a quotation is the garden brief. For anything else, call or email.', maxLength: 300 },
        { id: 'contact.hours', type: 'text', label: 'When you answer', default: '', maxLength: 80, help: 'Optional, e.g. “Monday to Friday, 8 am to 5 pm”. Leave empty to hide it.' },
      ],
    },
    {
      id: 'faq',
      label: 'Questions and answers',
      fields: [
        { id: 'faq.title', type: 'text', label: 'Title', default: 'Questions', maxLength: 60 },
        {
          id: 'faq.items',
          type: 'list',
          label: 'Questions',
          itemLabel: 'Question',
          maxItems: 8,
          fields: [
            { id: 'question', type: 'text', label: 'Question', default: '', maxLength: 120, required: true },
            { id: 'answer', type: 'longText', label: 'Answer', default: '', maxLength: 600 },
          ],
          default: [
            { question: 'Is sending a request the same as booking?', answer: 'No. The form asks for a quotation. Nothing is booked until you have read the written quotation and accepted it.' },
            { question: 'Do you only build your own designs?', answer: 'No. We build to our designs, to a designer’s plans, or simply lay a terrace or plant a hedge — tell us what you have.' },
            { question: 'When is the best time to start?', answer: 'Design can start any time. Building and planting each have their best months — the Garden Year on the home page shows them, and we confirm timing for your site.' },
            { question: 'Do you need to see the garden?', answer: 'Almost always. Levels, soil, drainage and access change a quotation, so we visit before we price anything but the smallest jobs.' },
            { question: 'Can you look after the garden afterwards?', answer: 'Yes. New planting needs care for its first two or three years; we can agree seasonal visits once the work is done.' },
          ],
        },
      ],
    },
    {
      id: 'privacy',
      label: 'Privacy page',
      description: 'Check this text against how you actually handle requests before you publish.',
      fields: [
        {
          id: 'privacy.body',
          type: 'longText',
          label: 'Text',
          maxLength: 5000,
          default:
            'When you send a request through this website, we receive what you enter: your name, your email address and/or phone number, the area (and postcode, if you give it), your answers about the garden and any notes. We use them only to reply to you and to prepare a quotation.\n\nYour request is stored in this website’s own database, which only the owners of the business can open after signing in. It is never sold or used for advertising.\n\nThis website does not use advertising or tracking cookies, and the request form does not save what you type in your browser.\n\nWe keep requests for as long as we need them to reply, to quote and to keep basic business records, then delete them. To see, correct or delete what we hold about you, contact us using the details on the Contact page.',
        },
      ],
    },
    {
      id: 'footer',
      label: 'Footer',
      fields: [
        { id: 'footer.note', type: 'text', label: 'Short line', default: 'Garden design, landscape and planting.', maxLength: 80 },
        { id: 'footer.legal', type: 'text', label: 'Legal line', default: '', maxLength: 160, help: 'Optional, e.g. your company name and registration number. Leave empty to hide it.' },
        { id: 'footer.instagram', type: 'link', label: 'Instagram address', default: '', allow: ['https'], help: 'Optional: https://www.instagram.com/…' },
        { id: 'footer.ownerLink', type: 'toggle', label: 'Show “Owner sign-in” in the footer', default: true },
      ],
    },
    {
      id: 'seo',
      label: 'Search engines',
      fields: [
        { id: 'seo.description', type: 'longText', label: 'Home page description', default: 'Garden design and landscaping: stone terraces, paths and walls, planting, lawns and meadows, outdoor living and seasonal garden care.', maxLength: 300, help: 'What search results show under your name: one or two plain sentences.' },
      ],
    },
  ],
});

export default siteContent;
