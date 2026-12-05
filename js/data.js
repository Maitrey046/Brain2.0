// Content for the Brain Explorer: regions, processes and signal pathways.
// Everything here is a simplified, educational summary.

export const GROUPS = [
  { id: 'cortex', title: 'Cerebrum: the four lobes' },
  { id: 'base', title: 'Hindbrain' },
  { id: 'deep', title: 'Deep structures (inside)' },
  { id: 'area', title: 'Functional areas on the cortex' },
  { id: 'special', title: 'Additional anatomy' },
];

/**
 * group: 'cortex' lobes cover the surface, 'base' parts are visible from outside,
 *        'deep' parts sit inside the cerebrum and need the cortex made see-through.
 * dir:   unit direction (in the lobe's ellipsoid frame) used to place labels and pathway ends.
 * focus/view/zoom: where the camera looks when the region is selected.
 */
export const REGIONS = [
  {
    id: 'frontal', name: 'Frontal lobe', group: 'cortex', color: '#5b8def',
    location: 'Front of the brain, behind the forehead and in front of the central sulcus (a deep groove across the top).',
    functions: [
      'Planning, decision-making and self-control',
      'Starting voluntary movement (motor cortex)',
      'Producing speech and language (Broca\u2019s area, usually left side)',
      'Working memory and keeping attention on a goal',
    ],
    dir: [0.55, 0.55, 0.75], focus: [0, 0.9, 2.6], view: [0.9, 0.45, 1], zoom: 0.8,
  },
  {
    id: 'parietal', name: 'Parietal lobe', group: 'cortex', color: '#e8b84a',
    location: 'Top and upper back of the brain, behind the central sulcus and above the temporal lobe.',
    functions: [
      'Touch, pressure, temperature and pain (somatosensory cortex)',
      'Sense of where your body and objects are in space',
      'Combining information from different senses',
      'Directing spatial attention',
    ],
    dir: [0.4, 0.85, -0.3], focus: [0, 1.8, -1.2], view: [0.7, 1.1, -0.35], zoom: 0.8,
  },
  {
    id: 'temporal', name: 'Temporal lobe', group: 'cortex', color: '#4fbf9f',
    location: 'Sides of the brain, behind the temples and below the lateral (Sylvian) fissure.',
    functions: [
      'Hearing (auditory cortex)',
      'Understanding spoken language (Wernicke\u2019s area, usually left side)',
      'Recognising faces, objects and words',
      'Storing and retrieving memories, together with the hippocampus',
    ],
    dir: [0.85, -0.5, 0.1], focus: [2.4, -1.0, 0.3], view: [1, -0.05, 0.3], zoom: 0.8,
  },
  {
    id: 'occipital', name: 'Occipital lobe', group: 'cortex', color: '#ee7d5b',
    location: 'Back of the brain, at the rear pole behind the parietal and temporal lobes.',
    functions: [
      'First stages of seeing (primary visual cortex)',
      'Detecting edges, shapes, colour and motion',
      'Sending visual information forward for recognition and action',
    ],
    dir: [0.3, 0.3, -0.9], focus: [0, 0.6, -3.6], view: [0.6, 0.3, -1], zoom: 0.8,
  },
  {
    id: 'cerebellum', name: 'Cerebellum', group: 'base', color: '#9a78d6',
    location: 'Low at the back of the head, tucked under the occipital lobes and behind the brainstem.',
    functions: [
      'Coordinating smooth, accurate movement',
      'Balance and posture',
      'Learning and fine-tuning motor skills such as riding a bike',
      'Contributes to timing and some thinking tasks',
    ],
    dir: [1, -0.15, -0.55], focus: [0, -1.7, -2.75], view: [0.9, -0.4, -1], zoom: 0.8,
  },
  {
    id: 'brainstem', name: 'Brainstem', group: 'base', color: '#8f9bb3',
    location: 'Stalk at the base of the brain that connects it to the spinal cord (midbrain, pons and medulla).',
    functions: [
      'Controls breathing, heart rate and blood pressure',
      'Keeps you awake and alert',
      'Relays signals between the brain and the body',
      'Handles reflexes such as swallowing and coughing',
    ],
    dir: [1, 0, 0.15], focus: [0, -1.8, -0.5], view: [1, 0, 0.35], zoom: 0.7,
  },
  {
    id: 'hippocampus', name: 'Hippocampus', group: 'deep', color: '#b6cf5a',
    location: 'Seahorse-shaped fold on the inner side of each temporal lobe (one per side).',
    functions: [
      'Forming new long-term memories of events and facts',
      'Spatial memory and finding your way',
      'Helping memories settle into the cortex over time',
    ],
    dir: [0, 0, 0], focus: [1.6, -0.5, -0.5], view: [1, 0.55, 0.5], zoom: 0.62,
  },
  {
    id: 'amygdala', name: 'Amygdala', group: 'deep', color: '#d9444f',
    location: 'Almond-sized cluster at the front end of each hippocampus, deep in the temporal lobe.',
    functions: [
      'Judging whether something matters emotionally, especially threat',
      'Triggering fast fear and arousal responses',
      'Giving memories their emotional weight',
    ],
    dir: [0, 0, 0], focus: [1.8, -1.05, 1.1], view: [1, 0.5, 0.6], zoom: 0.58,
  },
  {
    id: 'thalamus', name: 'Thalamus', group: 'deep', color: '#38bdd8',
    location: 'Egg-shaped pair at the centre of the brain, sitting on top of the brainstem.',
    functions: [
      'Relays nearly all sensory signals to the cortex (smell takes a different route)',
      'Helps filter what gets your attention',
      'Takes part in sleep, wakefulness and movement loops',
    ],
    dir: [0, 0, 0], focus: [0.6, 0.3, -0.3], view: [1, 0.55, 0.55], zoom: 0.58,
  },
  {
    id: 'hypothalamus', name: 'Hypothalamus', group: 'deep', color: '#ffb36b',
    location: 'Small region below the thalamus at the base of the brain, just above the pituitary gland.',
    functions: [
      'Regulates body temperature, hunger and thirst',
      'Sets daily sleep\u2013wake rhythms with the body clock',
      'Controls the pituitary gland, linking the nervous system to hormones',
      'Drives body responses to stress and emotion',
    ],
    dir: [0, 0, 0], focus: [0.3, -0.55, 0.4], view: [1, 0.4, 0.7], zoom: 0.5,
  },
  {
    id: 'basal', name: 'Basal ganglia', group: 'deep', color: '#e07bb8',
    location: 'Cluster of nuclei deep in each hemisphere, beside and around the thalamus (here: caudate and putamen).',
    functions: [
      'Helps start, stop and smooth voluntary movement',
      'Builds habits and learns from rewards (dopamine)',
      'Works in loops with the frontal cortex and thalamus',
    ],
    dir: [0, 0, 0], focus: [1.6, 0.5, 0.1], view: [1, 0.6, 0.6], zoom: 0.6,
  },
  {
    id: 'callosum', name: 'Corpus callosum', group: 'deep', color: '#cfd6e6',
    location: 'Thick arched band of nerve fibres in the middle of the brain, between the two hemispheres.',
    functions: [
      'Connects the left and right hemispheres',
      'Lets the two sides share information and coordinate',
      'Carries hundreds of millions of nerve fibres',
    ],
    dir: [0, 0, 0], focus: [0, 1.7, 0], view: [1, 0.5, 0.5], zoom: 0.65,
  },
  {
    id: 'motor', name: 'Primary motor cortex', group: 'area', color: '#2f6bff',
    location: 'Strip of the frontal lobe just in front of the central sulcus, running over the top of the brain.',
    functions: [
      'Sends commands that make muscles move',
      'Laid out as a body map: hands and face get a large share',
      'Each side mostly controls the opposite side of the body',
    ],
    dir: [0, 0, 0], focus: [1.6, 2.0, 0.6], view: [0.6, 1, 0.5], zoom: 0.65,
  },
  {
    id: 'somatosensory', name: 'Somatosensory cortex', group: 'area', color: '#ffa31a',
    location: 'Strip of the parietal lobe just behind the central sulcus, next to the motor cortex.',
    functions: [
      'Receives touch, pressure, temperature, pain and body position',
      'Also laid out as a body map, mostly for the opposite side',
      'Tells you where on your body something happened',
    ],
    dir: [0, 0, 0], focus: [1.6, 2.0, -0.2], view: [0.6, 1, -0.2], zoom: 0.65,
  },
  {
    id: 'broca', name: 'Broca\u2019s area', group: 'area', color: '#8fb5ff', sides: [-1],
    location: 'Lower part of the frontal lobe, usually on the left side (in most people).',
    functions: [
      'Helps plan and produce speech',
      'Supports grammar and sentence building',
      'Damage can cause halting speech while understanding stays fairly good',
    ],
    dir: [0, 0, 0], focus: [-2.6, 0.5, 2.2], view: [-1, 0.3, 0.7], zoom: 0.62,
  },
  {
    id: 'wernicke', name: 'Wernicke\u2019s area', group: 'area', color: '#2fd3a8', sides: [-1],
    location: 'Back part of the temporal lobe near the parietal lobe, usually on the left side (in most people).',
    functions: [
      'Helps you understand spoken and written language',
      'Links sounds to meanings',
      'Damage can cause fluent speech that makes little sense',
    ],
    dir: [0, 0, 0], focus: [-2.8, 0.1, -1.5], view: [-1, 0.3, -0.5], zoom: 0.62,
  },
  {
    id: 'auditory', name: 'Auditory cortex', group: 'area', color: '#19a98a',
    location: 'Top of the temporal lobe, partly tucked into the lateral fissure.',
    functions: [
      'First cortical stage of hearing',
      'Analyses pitch, loudness and timing of sounds',
      'Passes sound information on for speech and music processing',
    ],
    dir: [0, 0, 0], focus: [2.9, -0.4, 0.0], view: [1, 0.1, 0.1], zoom: 0.62,
  },
  {
    id: 'visual', name: 'Primary visual cortex', group: 'area', color: '#ff5a2e',
    location: 'Rear tip of the occipital lobe, extending onto its inner surface.',
    functions: [
      'First cortical stage of seeing',
      'Detects edges, orientation and motion',
      'Each side processes the opposite half of the visual field',
    ],
    dir: [0, 0, 0], focus: [0.8, 0.3, -4.0], view: [0.5, 0.2, -1], zoom: 0.62,
  },
  { id: 'pineal', name: 'Pineal gland', group: 'deep', color: '#d58bff', location: 'Small midline endocrine gland behind the thalamus, near the roof of the third ventricle.', functions: ['Releases melatonin, especially in darkness', 'Helps time daily sleep–wake rhythms'], dir: [0, 0, 0], focus: [0, 0.6, -1.35], view: [1, 0.55, 0.55], zoom: 0.5 },
  { id: 'optic-nerve', name: 'Optic nerves', group: 'special', color: '#ffdf62', location: 'Paired bundles of retinal axons running from each eye toward the optic chiasm.', functions: ['Carry visual signals from each retina', 'At the chiasm, fibres from the nasal half of each retina cross to the opposite side'], dir: [0, 0, 0], focus: [0, 0.1, 2.0], view: [1, 0.2, 0.7], zoom: 0.55 },
  { id: 'optic-chiasm', name: 'Optic chiasm', group: 'deep', color: '#ffca54', location: 'Midline crossing point just in front of the hypothalamus, where some optic nerve fibres cross.', functions: ['Combines input from both eyes', 'Routes visual-field information to the opposite cerebral hemisphere'], dir: [0, 0, 0], focus: [0, 0.1, 1.1], view: [1, 0.3, 0.65], zoom: 0.5 },
  { id: 'lgn', name: 'Lateral geniculate nucleus (LGN)', group: 'deep', color: '#f09b47', location: 'Visual relay nucleus on the back of each thalamus.', functions: ['Receives most retinal input after the optic chiasm', 'Relays organised visual signals to primary visual cortex'], dir: [0, 0, 0], focus: [0.9, 0.3, -0.35], view: [1, 0.5, 0.6], zoom: 0.5 },
  { id: 'gyri', name: 'Major gyri', group: 'special', color: '#ff8eaa', location: 'Raised folds of the cerebral cortex, separated by sulci. The model’s folded surface is stylised.', functions: ['Precentral gyrus: primary motor cortex', 'Postcentral gyrus: primary somatosensory cortex', 'Superior, middle and inferior frontal gyri', 'Superior, middle and inferior temporal gyri', 'Supramarginal and angular gyri; cingulate gyrus; parahippocampal gyrus'], dir: [0, 0, 0], focus: [1.8, 1.1, 0.3], view: [1, 0.6, 0.5], zoom: 0.7 },
];

const FACTS = {
  frontal: 'The frontal lobe keeps maturing into the mid-twenties.',
  parietal: 'Damage to one side can cause neglect, where people ignore half of the space around them.',
  temporal: 'The famous patient H.M. lost tissue in the medial temporal lobes and could no longer form new long-term memories.',
  occipital: 'Each side of the occipital lobe processes the opposite half of what both eyes see.',
  cerebellum: 'It is about a tenth of the brain\u2019s volume but holds most of its neurons.',
  brainstem: 'Damage here can be life-threatening because it controls breathing and heartbeat.',
  hippocampus: 'Studies of London taxi drivers found enlarged posterior hippocampi after years of learning the city.',
  amygdala: 'Despite its \u201cfear centre\u201d reputation, it also responds to positive and surprising events.',
  thalamus: 'The name comes from the Greek for \u201cinner chamber\u201d.',
  hypothalamus: 'It connects the nervous system to the hormone system through the pituitary gland.',
  basal: 'Loss of dopamine-producing neurons that connect to this area underlies Parkinson\u2019s disease.',
  callosum: 'It is the largest bundle of nerve fibres in the brain.',
  motor: 'The body map here is called the \u201cmotor homunculus\u201d.',
  somatosensory: 'Fingertips and lips take up far more space here than the back does.',
  broca: 'Named after Paul Broca, who studied a patient with severe speech difficulty in 1861.',
  wernicke: 'Named after Carl Wernicke, who described language-comprehension problems in 1874.',
  auditory: 'It responds to different pitches in an orderly map, much like piano keys.',
  visual: 'A small injury here can cause a blind patch in the opposite visual field.',
  pineal: 'The pineal gland is named for its pinecone-like shape.',
  'optic-nerve': 'The optic nerve is technically a central nervous system tract, rather than a peripheral nerve.',
  'optic-chiasm': 'Only some optic nerve fibres cross at the chiasm; this arrangement supports binocular vision.',
  lgn: 'The LGN preserves information from separate retinal locations in layered maps.',
  gyri: 'A gyrus is a raised fold; a sulcus is a groove between folds.',
};
for (const r of REGIONS) r.fact = FACTS[r.id];

/** Order for the guided tour. */
export const TOUR = ['frontal', 'parietal', 'temporal', 'occipital', 'cerebellum', 'brainstem', 'thalamus', 'hypothalamus', 'hippocampus', 'amygdala', 'basal', 'callosum'];

export const REGION_BY_ID = Object.fromEntries(REGIONS.map((r) => [r.id, r]));

/** Off-brain markers used as the start or end of a pathway. Position is for the right side. */
export const EXTERNALS = {
  body: { name: 'Body (via spinal cord)', pos: [0, -4.55, -1.15] },
  eyes: { name: 'Eyes', pos: [1.5, -0.55, 5.5] },
  nose: { name: 'Nasal receptors', pos: [1.0, -0.15, 4.9] },
  'olfactory-bulb': { name: 'Olfactory bulb', pos: [0.55, -0.05, 3.15] },
  'olfactory-tract': { name: 'Olfactory tract', pos: [0.65, 0.0, 2.0] },
  ears: { name: 'Ears', pos: [4.7, -0.9, -0.2] },
};

/**
 * Steps list the regions that are active, and the pathways drawn: [from, to, options].
 * Options: single (draw once on the midline), arc (curve bulge, default 0.18).
 */
export const PROCESSES = [
  {
    id: 'sensory', name: 'Sensory input', color: '#ffe94d',
    summary: 'How touch, sight and hearing reach conscious awareness.',
    steps: [
      {
        title: 'Signals enter',
        text: 'Touch receptors in the skin send electrical signals along nerves and up the spinal cord into the brainstem.',
        regions: ['brainstem'],
        paths: [['body', 'brainstem', { single: true, arc: 0 }]],
      },
      {
        title: 'The thalamus relays',
        text: 'The brainstem passes the signals to the thalamus, the brain\u2019s relay station. Signals from the eyes arrive there too.',
        regions: ['brainstem', 'thalamus'],
        paths: [['brainstem', 'thalamus', { arc: 0.1 }], ['eyes', 'thalamus', { arc: 0.12 }]],
      },
      {
        title: 'Each sense finds its cortex',
        text: 'The thalamus forwards touch to the parietal lobe, vision to the occipital lobe and hearing to the temporal lobe.',
        regions: ['thalamus', 'parietal', 'occipital', 'temporal'],
        paths: [['thalamus', 'parietal'], ['thalamus', 'occipital'], ['thalamus', 'temporal']],
      },
      {
        title: 'Senses are combined',
        text: 'Association areas merge the senses into one picture. The frontal lobe uses it to interpret what is happening and decide what to do.',
        regions: ['parietal', 'occipital', 'temporal', 'frontal'],
        paths: [['occipital', 'parietal', { arc: 0.3 }], ['parietal', 'frontal', { arc: 0.3 }], ['temporal', 'frontal', { arc: 0.3 }]],
      },
    ],
  },
  {
    id: 'movement', name: 'Movement', color: '#40ffb4',
    summary: 'From an intention to a smooth, corrected action.',
    steps: [
      {
        title: 'A plan forms',
        text: 'The frontal lobe sets a goal, such as reaching for a cup, and plans the movement.',
        regions: ['frontal'],
        paths: [],
      },
      {
        title: 'Commands go down',
        text: 'Motor areas send commands through the brainstem and spinal cord to the muscles.',
        regions: ['frontal', 'brainstem'],
        paths: [['frontal', 'brainstem'], ['brainstem', 'body', { single: true, arc: 0 }]],
      },
      {
        title: 'The cerebellum fine-tunes',
        text: 'The cerebellum compares the plan with what is happening, smooths timing and balance, and sends corrections back to the frontal lobe through the thalamus.',
        regions: ['cerebellum', 'thalamus', 'frontal'],
        paths: [['brainstem', 'cerebellum', { arc: 0.1 }], ['cerebellum', 'thalamus', { arc: 0.1 }], ['thalamus', 'frontal']],
      },
      {
        title: 'Feedback arrives',
        text: 'Touch and body-position signals travel back up to the parietal lobe, which updates the frontal lobe for the next adjustment.',
        regions: ['parietal', 'frontal', 'thalamus'],
        paths: [['body', 'brainstem', { single: true, arc: 0 }], ['brainstem', 'thalamus', { arc: 0.1 }], ['thalamus', 'parietal'], ['parietal', 'frontal', { arc: 0.3 }]],
      },
    ],
  },
  {
    id: 'memory', name: 'Memory formation', color: '#ff7ce5',
    summary: 'How an experience becomes a lasting memory.',
    steps: [
      {
        title: 'Experience arrives',
        text: 'Sensory areas process what you see, hear and feel, and pass the results to the temporal lobe.',
        regions: ['occipital', 'parietal', 'temporal'],
        paths: [['occipital', 'temporal', { arc: 0.3 }], ['parietal', 'temporal', { arc: 0.3 }]],
      },
      {
        title: 'The hippocampus binds',
        text: 'The hippocampus links the details of what, where and when into a single new memory.',
        regions: ['temporal', 'hippocampus'],
        paths: [['temporal', 'hippocampus', { arc: 0.05 }]],
      },
      {
        title: 'Emotion adds weight',
        text: 'The amygdala signals how much the moment matters emotionally, which helps strong experiences stick.',
        regions: ['amygdala', 'hippocampus'],
        paths: [['amygdala', 'hippocampus', { arc: 0.15 }]],
      },
      {
        title: 'Consolidation',
        text: 'Over time, especially during sleep, memories are thought to be strengthened and spread across the cortex.',
        regions: ['hippocampus', 'temporal', 'parietal', 'frontal'],
        paths: [['hippocampus', 'temporal', { arc: 0.05 }], ['hippocampus', 'parietal'], ['hippocampus', 'frontal']],
      },
    ],
  },
  {
    id: 'emotion', name: 'Emotion', color: '#ff3d81',
    summary: 'A fast alarm, a body response and a second opinion.',
    steps: [
      {
        title: 'Something is sensed',
        text: 'Imagine a dog suddenly running at you. Visual signals from the eyes reach the thalamus.',
        regions: ['thalamus'],
        paths: [['eyes', 'thalamus', { arc: 0.12 }]],
      },
      {
        title: 'Quick appraisal',
        text: 'A fast route sends a rough signal straight to the amygdala, while a slower route through the visual cortex builds a detailed picture.',
        regions: ['thalamus', 'amygdala', 'occipital'],
        paths: [['thalamus', 'amygdala', { arc: 0.1 }], ['thalamus', 'occipital']],
      },
      {
        title: 'The body responds',
        text: 'The amygdala triggers brainstem circuits (with help from regions not shown, such as the hypothalamus), raising heart rate and alertness.',
        regions: ['amygdala', 'brainstem'],
        paths: [['amygdala', 'brainstem'], ['brainstem', 'body', { single: true, arc: 0 }]],
      },
      {
        title: 'Context and control',
        text: 'The hippocampus adds context (is this dog yours?) and the frontal lobe can calm the alarm when the threat is judged low.',
        regions: ['hippocampus', 'frontal', 'amygdala'],
        paths: [['hippocampus', 'amygdala', { arc: 0.15 }], ['frontal', 'amygdala']],
      },
    ],
  },
  {
    id: 'attention', name: 'Attention', color: '#ffffff',
    summary: 'Staying alert and choosing what to focus on.',
    steps: [
      {
        title: 'Staying alert',
        text: 'Brainstem circuits keep you awake and set your overall level of alertness by signalling the thalamus.',
        regions: ['brainstem', 'thalamus'],
        paths: [['brainstem', 'thalamus', { arc: 0.1 }]],
      },
      {
        title: 'Filtering input',
        text: 'The thalamus helps decide which incoming sensory signals are passed on to the cortex.',
        regions: ['thalamus', 'occipital', 'temporal'],
        paths: [['thalamus', 'occipital'], ['thalamus', 'temporal']],
      },
      {
        title: 'Setting a goal',
        text: 'The frontal lobe decides what matters right now and signals the parietal lobe to direct focus there.',
        regions: ['frontal', 'parietal'],
        paths: [['frontal', 'parietal', { arc: 0.3 }]],
      },
      {
        title: 'Boosting what matters',
        text: 'The parietal lobe turns up processing of the chosen target in sensory areas, and loops through the thalamus keep that focus steady.',
        regions: ['parietal', 'occipital', 'temporal', 'thalamus', 'frontal'],
        paths: [['parietal', 'occipital', { arc: 0.3 }], ['parietal', 'temporal', { arc: 0.3 }], ['frontal', 'thalamus']],
      },
    ],
  },
  {
    id: 'language', name: 'Language', color: '#00e5ff', view: 'leftHome',
    summary: 'Hearing a question and answering out loud.',
    steps: [
      { title: 'Sound arrives', text: 'Sound from the ears reaches the thalamus and then the auditory cortex in the temporal lobe.',
        regions: ['thalamus', 'auditory'], paths: [['ears', 'thalamus', { arc: 0.1 }], ['thalamus', 'auditory', { arc: 0.1 }]] },
      { title: 'Understanding', text: 'Wernicke\u2019s area links the sounds to word meanings. In most people this happens on the left side.',
        regions: ['auditory', 'wernicke'], paths: [['auditory', 'wernicke', { arc: 0.1 }]] },
      { title: 'Planning a reply', text: 'A bundle of fibres carries the meaning forward to Broca\u2019s area, which plans the words and grammar.',
        regions: ['wernicke', 'broca'], paths: [['wernicke', 'broca', { arc: 0.3 }]] },
      { title: 'Speaking', text: 'Motor cortex and the brainstem drive the lips, tongue and voice box to produce the sounds.',
        regions: ['broca', 'motor', 'brainstem'], paths: [['broca', 'motor', { arc: 0.2 }], ['motor', 'brainstem'], ['brainstem', 'body', { single: true, arc: 0 }]] },
    ],
  },
  {
    id: 'vision', name: 'Vision', color: '#ffb020',
    summary: 'From light in the eye to recognising and reaching.',
    steps: [
      { title: 'Light becomes signals', text: 'The retina turns light into electrical signals that travel along the optic nerves to the thalamus.',
        regions: ['thalamus'], paths: [['eyes', 'thalamus', { arc: 0.12 }]] },
      { title: 'First cortical stage', text: 'The thalamus sends the signals to the primary visual cortex at the back of the brain, which picks out edges and motion.',
        regions: ['thalamus', 'visual'], paths: [['thalamus', 'visual']] },
      { title: 'Two streams', text: 'Information flows on to the temporal lobe (\u201cwhat is it?\u201d) and the parietal lobe (\u201cwhere is it, how do I reach it?\u201d).',
        regions: ['visual', 'temporal', 'parietal'], paths: [['visual', 'temporal', { arc: 0.3 }], ['visual', 'parietal', { arc: 0.3 }]] },
      { title: 'Acting on what you see', text: 'Both streams feed the frontal lobe, which decides what to do, such as picking up the object.',
        regions: ['temporal', 'parietal', 'frontal', 'motor'], paths: [['temporal', 'frontal', { arc: 0.3 }], ['parietal', 'frontal', { arc: 0.3 }], ['frontal', 'motor', { arc: 0.2 }]] },
    ],
  },
  {
    id: 'visual-pathway', name: 'Visual pathway', color: '#ffb020', summary: 'From retinal signals through the optic nerves and chiasm to the thalamus and visual cortex.',
    steps: [
      { title: 'Retina to optic nerves', text: 'Photoreceptors and retinal circuits encode light. Ganglion-cell axons form the optic nerves.', regions: ['optic-nerve'], paths: [['eyes', 'optic-nerve', { arc: 0.05 }]] },
      { title: 'Crossing at the chiasm', text: 'At the optic chiasm, nasal-retinal fibres cross while temporal-retinal fibres remain on the same side.', regions: ['optic-nerve', 'optic-chiasm'], paths: [['optic-nerve', 'optic-chiasm', { arc: 0.05 }]] },
      { title: 'Thalamic relay', text: 'Optic tract fibres carry each visual hemifield mainly to the opposite lateral geniculate nucleus of the thalamus.', regions: ['optic-chiasm', 'lgn'], paths: [['optic-chiasm', 'lgn', { arc: 0.05 }]] },
      { title: 'To visual cortex', text: 'Optic radiations carry LGN output to primary visual cortex in the occipital lobe.', regions: ['lgn', 'visual'], paths: [['lgn', 'visual', { arc: 0.1 }]] },
    ],
  },
  {
    id: 'olfactory-pathway', name: 'Olfactory pathway', color: '#8fe06f', summary: 'From smell receptors through the olfactory bulb and tract to primary olfactory cortex.',
    steps: [
      { title: 'Odour is detected', text: 'Receptors in the upper nasal cavity respond to airborne chemicals and send axons through the cribriform plate.', regions: [], paths: [['nose', 'olfactory-bulb', { arc: 0.05 }]] },
      { title: 'Olfactory bulb', text: 'The olfactory bulb begins processing the receptor patterns and sends output along the olfactory tract.', regions: [], paths: [['olfactory-bulb', 'olfactory-tract', { arc: 0.05 }]] },
      { title: 'Primary olfactory cortex', text: 'The tract projects to primary olfactory areas, including piriform cortex and parts of the amygdala.', regions: ['amygdala'], paths: [['olfactory-tract', 'amygdala', { arc: 0.12 }]] },
      { title: 'Meaning and memory', text: 'Further connections with orbitofrontal and limbic regions help identify odours and link them to memories; the first cortical relay bypasses the thalamus.', regions: ['amygdala', 'hippocampus', 'frontal'], paths: [['amygdala', 'hippocampus', { arc: 0.1 }], ['amygdala', 'frontal', { arc: 0.15 }]] },
    ],
  },
  {
    id: 'auditory-pathway', name: 'Auditory pathway', color: '#37d9be', summary: 'From the cochlea through brainstem relays and the thalamus to auditory cortex.',
    steps: [
      { title: 'Cochlea converts sound', text: 'Hair cells in the cochlea convert vibration into neural signals carried by the auditory nerve.', regions: ['brainstem'], paths: [['ears', 'brainstem', { arc: 0.08 }]] },
      { title: 'Brainstem relays', text: 'Signals synapse in cochlear nuclei and travel through several brainstem relays; many fibres project to both sides.', regions: ['brainstem'], paths: [] },
      { title: 'Midbrain and thalamus', text: 'The pathway reaches the inferior colliculus and then the medial geniculate nucleus of the thalamus.', regions: ['brainstem', 'thalamus'], paths: [['brainstem', 'thalamus', { arc: 0.08 }]] },
      { title: 'Auditory cortex', text: 'Auditory radiations carry signals to primary auditory cortex in the temporal lobe.', regions: ['thalamus', 'auditory'], paths: [['thalamus', 'auditory', { arc: 0.08 }]] },
    ],
  },
  {
    id: 'pain', name: 'Pain', color: '#ff2e2e',
    summary: 'How a sharp stimulus becomes a feeling you can turn up or down.',
    steps: [
      { title: 'Alarm from the body', text: 'Pain-sensing nerve endings send signals up the spinal cord to the brainstem.',
        regions: ['brainstem'], paths: [['body', 'brainstem', { single: true, arc: 0 }]] },
      { title: 'Relay', text: 'The brainstem and thalamus pass the signal upward.',
        regions: ['brainstem', 'thalamus'], paths: [['brainstem', 'thalamus', { arc: 0.1 }]] },
      { title: 'Where and how bad', text: 'The somatosensory cortex locates and grades the pain, while the amygdala and related regions add the unpleasantness.',
        regions: ['thalamus', 'somatosensory', 'amygdala'], paths: [['thalamus', 'somatosensory'], ['thalamus', 'amygdala', { arc: 0.1 }]] },
      { title: 'Turning it down', text: 'The frontal lobe and brainstem circuits can dampen incoming pain signals, which is one reason attention and expectation change how much something hurts.',
        regions: ['frontal', 'brainstem'], paths: [['frontal', 'brainstem']] },
    ],
  },
  {
    id: 'reward', name: 'Reward and habits', color: '#b8ff3d',
    summary: 'How rewards shape what you choose to do again.',
    steps: [
      { title: 'Better than expected', text: 'Dopamine neurons in the midbrain fire when an outcome turns out better than predicted.',
        regions: ['brainstem'], paths: [] },
      { title: 'A teaching signal', text: 'Dopamine is broadcast to the basal ganglia and the frontal lobe.',
        regions: ['brainstem', 'basal', 'frontal'], paths: [['brainstem', 'basal', { arc: 0.1 }], ['brainstem', 'frontal']] },
      { title: 'Choices update', text: 'The frontal lobe and basal ganglia adjust how likely you are to repeat the action.',
        regions: ['frontal', 'basal'], paths: [['frontal', 'basal', { arc: 0.15 }]] },
      { title: 'Habits form', text: 'With repetition, loops through the basal ganglia and thalamus make the action smoother and more automatic.',
        regions: ['basal', 'thalamus', 'frontal'], paths: [['basal', 'thalamus', { arc: 0.1 }], ['thalamus', 'frontal']] },
    ],
  },
  {
    id: 'stress', name: 'Stress response', color: '#ff7a1a',
    summary: 'The slower hormone side of a threat response.',
    steps: [
      { title: 'Threat noticed', text: 'The amygdala flags something as threatening.',
        regions: ['amygdala'], paths: [['thalamus', 'amygdala', { arc: 0.1 }]] },
      { title: 'Alarm to the hypothalamus', text: 'The amygdala signals the hypothalamus, which coordinates the body\u2019s stress response.',
        regions: ['amygdala', 'hypothalamus'], paths: [['amygdala', 'hypothalamus', { arc: 0.1 }]] },
      { title: 'Hormones released', text: 'The hypothalamus signals the pituitary gland, which triggers the adrenal glands to release cortisol into the blood. This is shown here as one simplified path.',
        regions: ['hypothalamus'], paths: [['hypothalamus', 'body', { single: true, arc: 0.05 }]] },
      { title: 'Switching it off', text: 'The hippocampus and frontal lobe help shut the stress response down once the threat has passed.',
        regions: ['hippocampus', 'frontal', 'hypothalamus'], paths: [['hippocampus', 'hypothalamus', { arc: 0.1 }], ['frontal', 'hypothalamus']] },
    ],
  },
  {
    id: 'sleep', name: 'Sleep and wake', color: '#8aa0ff',
    summary: 'How the brain winds down for the night.',
    steps: [
      { title: 'The body clock', text: 'A cluster in the hypothalamus keeps a roughly 24-hour rhythm, set mainly by light detected through the eyes.',
        regions: ['hypothalamus'], paths: [['eyes', 'hypothalamus', { arc: 0.12 }]] },
      { title: 'Winding down', text: 'Sleep-promoting circuits in the hypothalamus quiet the brainstem systems that keep you alert.',
        regions: ['hypothalamus', 'brainstem'], paths: [['hypothalamus', 'brainstem', { arc: 0.1 }]] },
      { title: 'The gate closes', text: 'With alerting signals reduced, the thalamus relays less of the outside world to the cortex.',
        regions: ['brainstem', 'thalamus'], paths: [['brainstem', 'thalamus', { arc: 0.1 }]] },
      { title: 'Memory replay', text: 'During sleep the hippocampus and cortex exchange signals that are thought to help stabilise memories.',
        regions: ['hippocampus', 'temporal', 'frontal'], paths: [['hippocampus', 'temporal', { arc: 0.05 }], ['hippocampus', 'frontal']] },
    ],
  },
];

export const PROCESS_BY_ID = Object.fromEntries(PROCESSES.map((p) => [p.id, p]));
