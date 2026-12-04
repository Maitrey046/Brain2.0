// Content for the Brain Explorer: regions, processes and signal pathways.
// Everything here is a simplified, educational summary.

export const GROUPS = [
  { id: 'cortex', title: 'Cerebrum: the four lobes' },
  { id: 'base', title: 'Hindbrain' },
  { id: 'deep', title: 'Deep structures (inside)' },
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
];

export const REGION_BY_ID = Object.fromEntries(REGIONS.map((r) => [r.id, r]));

/** Off-brain markers used as the start or end of a pathway. Position is for the right side. */
export const EXTERNALS = {
  body: { name: 'Body (via spinal cord)', pos: [0, -4.55, -1.15] },
  eyes: { name: 'Eyes', pos: [1.5, -0.55, 5.5] },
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
];

export const PROCESS_BY_ID = Object.fromEntries(PROCESSES.map((p) => [p.id, p]));
