// Ashlar & Rowan's services and the questions the request form asks for each.
// `service-business-engine setup` installs them in a new Supabase project;
// after that the owner changes them in the dashboard (Services, Request form)
// and this file is only used for the development preview and the demo.
// Option ids and question keys are permanent: change a label freely, never
// reuse an id for a different meaning.
//
// What a landscaper needs before replying, and no more: the kind of outdoor
// space, how much of it the work involves, anything about the site that
// changes the job (slope, wet ground, access), and a preferred time to start.
// Never asked: when the house is empty, gate or alarm codes, access keys,
// financial details. A request asks for a quotation — nothing here schedules,
// books, bills or subscribes.
import { defineServiceNiche } from '@profitstudio/service-business-engine';

const options = (...pairs: Array<[string, string]>) => pairs.map(([id, label]) => ({ id, label }));

export const niche = defineServiceNiche({
  id: 'landscaping',
  label: 'Landscaping Company',
  contact: { mode: 'email_or_phone', preferred: ['email', 'phone'] },
  location: { area: 'required', postcode: 'optional', address: 'hidden' },
  description: 'optional',
  questions: {
    space_type: {
      kind: 'select',
      label: 'What kind of outdoor space is it?',
      required: true,
      options: options(
        ['front', 'Front garden'],
        ['back', 'Back garden'],
        ['courtyard', 'Courtyard or walled garden'],
        ['roof', 'Roof terrace or balcony'],
        ['grounds', 'Large garden or grounds'],
        ['shared', 'Shared or business grounds'],
      ),
    },
    project_scope: {
      kind: 'select',
      label: 'How much of the garden does the work involve?',
      required: true,
      options: options(['feature', 'One feature — a path, a border, a terrace'], ['part', 'Part of the garden'], ['whole', 'The whole garden'], ['several', 'Several areas, or the grounds']),
    },
    garden_size: {
      kind: 'select',
      label: 'Roughly how big is the garden?',
      options: options(['small', 'Small — up to about 50 m²'], ['medium', 'Medium — about 50 to 200 m²'], ['large', 'Large — about 200 to 1,000 m²'], ['grounds', 'More than 1,000 m²'], ['unsure', 'Not sure']),
    },
    site_conditions: {
      kind: 'multiSelect',
      label: 'Anything about the site we should know?',
      options: options(
        ['slope', 'A slope or changes of level'],
        ['wet', 'Heavy clay or wet ground'],
        ['shade', 'Shade from trees or buildings'],
        ['exposed', 'Exposed to wind or the sea'],
        ['access', 'Narrow access — no room for machinery'],
        ['keep', 'Trees or features to keep'],
      ),
    },
    design_scope: {
      kind: 'select',
      label: 'What would you like from us?',
      required: true,
      options: options(['consultation', 'A consultation to get started'], ['design', 'A design to build later'], ['design-build', 'Design and build']),
    },
    hard_elements: {
      kind: 'multiSelect',
      label: 'What would you like built?',
      required: true,
      options: options(['terrace', 'A terrace or patio'], ['paths', 'Paths'], ['steps', 'Steps'], ['walls', 'Walls or raised beds'], ['boundaries', 'Boundaries — walls, fences, gates']),
    },
    surface: {
      kind: 'select',
      label: 'Any material in mind?',
      options: options(['stone', 'Natural stone'], ['setts', 'Setts or brick'], ['gravel', 'Gravel'], ['timber', 'Timber'], ['porcelain', 'Porcelain'], ['advice', 'Not sure — we would like advice']),
    },
    area: {
      kind: 'number',
      label: 'Roughly how large is the area?',
      help: 'A rough figure is fine — we measure on the visit.',
      unit: 'area',
      min: 1,
      max: 100000,
    },
    planting_scope: {
      kind: 'multiSelect',
      label: 'What needs planting?',
      required: true,
      options: options(['borders', 'Borders'], ['trees', 'Trees'], ['hedges', 'Hedges'], ['climbers', 'Climbers and wall shrubs'], ['containers', 'Pots and containers']),
    },
    planting_style: {
      kind: 'select',
      label: 'Which planting style appeals?',
      options: options(['naturalistic', 'Naturalistic — grasses and perennials'], ['formal', 'Formal — clipped and structured'], ['cottage', 'Cottage — loose and full'], ['wildlife', 'Good for wildlife'], ['low-upkeep', 'Low upkeep'], ['unsure', 'Not sure yet']),
    },
    lawn_work: {
      kind: 'select',
      label: 'What would you like?',
      required: true,
      options: options(['turf', 'A new lawn from turf'], ['seed', 'A new lawn from seed'], ['meadow', 'A wildflower meadow'], ['renovate', 'Renovating an existing lawn']),
    },
    living_features: {
      kind: 'multiSelect',
      label: 'What would you like to add?',
      required: true,
      options: options(['pergola', 'A pergola or arbour'], ['deck', 'A timber deck'], ['lighting', 'Garden lighting'], ['fire', 'A fire pit or outdoor cooking area'], ['water', 'A water feature']),
    },
    care_visits: {
      kind: 'select',
      label: 'What kind of care are you looking for?',
      help: 'A preference for the quotation — nothing is scheduled or billed online.',
      required: true,
      options: options(['one-off', 'A one-off tidy'], ['seasonal', 'A few seasonal visits a year'], ['regular', 'Regular visits through the growing season']),
    },
    care_tasks: {
      kind: 'multiSelect',
      label: 'What needs doing?',
      options: options(['lawn', 'Lawn care'], ['pruning', 'Pruning and hedges'], ['borders', 'Borders and weeding'], ['leaves', 'Leaf clearance and a winter tidy']),
    },
    work_timing: {
      kind: 'select',
      label: 'When would you like work to start?',
      help: 'A preference to plan around — not a booking.',
      options: options(['soon', 'As soon as possible'], ['three-months', 'Within three months'], ['later', 'In three to twelve months'], ['flexible', 'We are flexible']),
    },
  },
  services: [
    {
      slug: 'garden-design',
      name: 'Garden design',
      summary: 'A survey, a concept and a planting plan — for us to build, or for you to build in stages.',
      description:
        'Every garden starts with the site: its levels, its soil, where the sun falls and where the wind comes from. We survey it, talk through how you want to use the space, then draw a concept, a detailed layout and a planting plan you can build all at once or in stages.\n\n- A measured survey of the garden\n- A concept plan and a detailed layout\n- A planting plan and plant list\n- Help choosing stone, timber and lighting',
      priceNote: 'Quoted after a first visit',
      questions: ['space_type', 'project_scope', 'design_scope', 'garden_size', 'site_conditions', 'work_timing'],
    },
    {
      slug: 'hard-landscaping',
      name: 'Terraces, paths & walls',
      summary: 'Stone terraces, paths, steps and walls laid on proper foundations.',
      description:
        'The structure of a garden lasts for decades when its foundations are right. We excavate, lay a compacted sub-base, manage the water, then lay natural stone, setts, gravel or timber with the joints and falls a Scottish winter needs.\n\n- Terraces and patios\n- Paths and steps\n- Retaining walls and raised beds\n- Drainage and edging',
      priceNote: 'Quoted after a site visit',
      questions: ['hard_elements', 'project_scope', 'surface', 'area', 'site_conditions', 'work_timing'],
    },
    {
      slug: 'planting',
      name: 'Planting',
      summary: 'Borders, trees and hedges chosen for your soil, your light and the way you garden.',
      description:
        'Plants chosen for the conditions they will live in — the soil, the shade, the exposure — and for how much time you want to spend on them. We prepare the ground properly, plant at the right time of year and leave clear notes on looking after it.\n\n- Borders of perennials and grasses\n- Trees and bare-root hedging\n- Climbers and wall shrubs\n- Containers for terraces and courtyards',
      priceNote: 'Quoted per planting plan',
      questions: ['planting_scope', 'planting_style', 'space_type', 'site_conditions', 'work_timing'],
    },
    {
      slug: 'lawns-meadows',
      name: 'Lawns & meadows',
      summary: 'New lawns from turf or seed, tired lawns renovated, and wildflower meadows.',
      description:
        'A good lawn is mostly what lies under it: levels, drainage and a proper seed bed. We prepare the ground, then lay turf or sow seed in spring or early autumn — or sow a wildflower meadow that needs cutting once or twice a year.\n\n- Ground preparation and levelling\n- Turf and seeded lawns\n- Lawn renovation\n- Wildflower meadows',
      priceNote: 'Quoted after a site visit',
      questions: ['lawn_work', 'area', 'site_conditions', 'work_timing'],
    },
    {
      slug: 'outdoor-living',
      name: 'Outdoor living',
      summary: 'Pergolas, decks, lighting and places to sit — the garden as a room.',
      description:
        'The parts of a garden you use in the evening: a deck by the kitchen door, a pergola to sit under, low lighting along a path, a fire pit for autumn. Designed with the rest of the garden, so they look as if they were always there.\n\n- Pergolas and arbours\n- Timber decks\n- Garden lighting\n- Fire pits and outdoor cooking areas',
      priceNote: 'Quoted per project',
      questions: ['living_features', 'space_type', 'project_scope', 'work_timing'],
    },
    {
      slug: 'garden-care',
      name: 'Garden care',
      summary: 'Seasonal care for gardens we have made, and for gardens that need a hand.',
      description:
        'Gardens change every year, and the first two or three years decide how well new planting settles. We offer seasonal visits to prune, feed, weed and tidy — agreed with you after a look at the garden, never sold online.\n\n- Pruning and hedge cutting\n- Border care and weeding\n- Lawn care\n- An autumn and winter tidy',
      priceNote: 'Quoted after a look at the garden',
      questions: ['care_visits', 'care_tasks', 'garden_size', 'space_type'],
    },
  ],
});

export default niche;
