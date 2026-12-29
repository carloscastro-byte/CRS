export type TrainingModule = { title: string; points: string[] }
export type QuizQuestion = { q: string; options: string[]; answer: number }

export type TrainingCourse = {
  slug: string
  title: string
  summary: string
  modules: TrainingModule[]
  quiz: QuizQuestion[]
  passMin: number
}

export const TRAINING_COURSES: TrainingCourse[] = [
  {
    slug: 'orientation',
    title: 'CRS Orientation',
    summary: 'Who we are, how to report, and how pay, time, and per diem work.',
    modules: [
      {
        title: 'Welcome to CRS',
        points: [
          'Controlled Risk Services supports construction, mission critical, and data center projects. Your conduct and work quality reflect on CRS and on our clients.',
          'Your direct supervisor is your first point of contact. If you cannot reach your supervisor, escalate to CRS Operations.',
          'Keep your phone charged and answer calls from your supervisor and site leadership during your shift.',
        ],
      },
      {
        title: 'Reporting',
        points: [
          'Report every injury, near miss, property damage, or unsafe condition to your supervisor right away, and in writing before the end of your shift.',
          'You have the right and the responsibility to stop work you believe is unsafe. CRS will not retaliate against you for using stop-work authority in good faith.',
        ],
      },
      {
        title: 'Pay, Time, and Per Diem',
        points: [
          'Clock in and out for every shift. Correct a missed punch with your supervisor within 24 hours.',
          "Per diem applies only to eligible assignments. It requires a lease or utility bill with the same address as your driver's license.",
          'Payroll cannot start until your W-4 and identification documents are uploaded and approved.',
        ],
      },
    ],
    quiz: [
      {
        q: 'Who is your first point of contact for questions during a shift?',
        options: ['A client employee', 'Your direct supervisor', 'Another worker'],
        answer: 1,
      },
      {
        q: 'When must an incident or near miss be reported in writing?',
        options: ['Only if someone is injured', 'Before the end of your shift', 'Within one week'],
        answer: 1,
      },
      {
        q: 'What can you do if you believe a task is unsafe?',
        options: ['Finish it quickly', 'Use your stop-work authority and tell your supervisor', 'Ignore it'],
        answer: 1,
      },
      {
        q: 'What document is required for per diem eligibility?',
        options: ["A lease or utility bill matching your driver's license address", 'A bank statement', 'A W-2'],
        answer: 0,
      },
      {
        q: 'How soon must a missed clock punch be corrected?',
        options: ['Within 24 hours', 'At the end of the pay period', 'It does not need to be corrected'],
        answer: 0,
      },
    ],
    passMin: 4,
  },
  {
    slug: 'construction',
    title: 'Construction Site Safety',
    summary: 'The hazards that cause most construction fatalities, PPE, fall protection, and trenching.',
    modules: [
      {
        title: 'The Focus Four Hazards',
        points: [
          'Most construction deaths come from four hazards: falls, struck-by, caught-in or caught-between, and electrocution.',
          'Before every task, look for these hazards, then remove or control each one before you start.',
        ],
      },
      {
        title: 'Fall Protection and PPE',
        points: [
          'On construction sites, fall protection is required at 6 feet or more above a lower level. That means guardrails, safety nets, or a personal fall arrest system.',
          'Inspect your harness and lanyard before every use. Take damaged equipment out of service.',
          'Minimum PPE is a hard hat, safety glasses, high-visibility vest, and safety-toe boots, plus any task-specific PPE.',
        ],
      },
      {
        title: 'Excavations and Housekeeping',
        points: [
          'A trench 5 feet deep or more needs a protective system, such as sloping, shoring, or a trench box, unless it is entirely in stable rock.',
          'Keep walkways, stairs, and exits clear. Most trips and falls on the same level come from poor housekeeping.',
        ],
      },
    ],
    quiz: [
      {
        q: 'At what height is fall protection required on construction sites?',
        options: ['4 feet', '6 feet', '10 feet'],
        answer: 1,
      },
      {
        q: 'Which of these is one of the Focus Four hazards?',
        options: ['Struck-by', 'Noise', 'Heat'],
        answer: 0,
      },
      {
        q: 'At what depth does a trench need a protective system?',
        options: ['3 feet', '5 feet', '8 feet'],
        answer: 1,
      },
      {
        q: 'What should you do with a damaged harness?',
        options: ['Use it carefully', 'Remove it from service and report it', 'Repair it with tape'],
        answer: 1,
      },
    ],
    passMin: 3,
  },
  {
    slug: 'excavation-type-c',
    title: 'Excavation and Trenching: Type C Soil (Expert)',
    summary: 'Expert-level course on OSHA 29 CFR 1926 Subpart P. CRS treats every excavation as Type C soil.',
    modules: [
      {
        title: 'CRS Rule: Every Excavation Is Type C',
        points: [
          'CRS classifies all soil as Type C, the least stable class in OSHA 29 CFR 1926 Subpart P, Appendix A. We do not use Type A or Type B values on any CRS assignment, even if a soil test suggests a stronger class.',
          'Type C soil has an unconfined compressive strength of 0.5 tons per square foot (48 kPa) or less. It includes granular soils such as gravel, sand, and loamy sand; submerged soil; soil from which water freely seeps; submerged rock that is not stable; and layered systems that slope into the excavation at 4 horizontal to 1 vertical or steeper.',
          'Previously disturbed soil, soil exposed to vibration from traffic, pile driving, or heavy equipment, and fissured soil all belong in Type C. These conditions are common on data center and civil sites.',
          'Using Type C everywhere removes the most common cause of cave-in fatalities: classifying soil as stronger than it is.',
        ],
      },
      {
        title: 'The Competent Person and Daily Inspections',
        points: [
          'A competent person must be able to identify existing and predictable hazards and must have the authority to take prompt corrective action, including stopping work and removing workers.',
          'The competent person inspects the excavation, adjacent areas, and protective systems before work starts, as needed throughout the shift, and after every rainstorm or other event that increases hazards.',
          'Signs of trouble include tension cracks, fissures, bulging or sloughing walls, water seepage, spalling, and settlement at the surface. Any of these means workers leave the excavation until it is made safe.',
          'Visual tests look at particle type, cracking, water, layering, and nearby structures. Manual tests include the thumb penetration test: Type C soil is easily penetrated several inches by the thumb and can be molded with light finger pressure.',
        ],
      },
      {
        title: 'Protective Systems Required in Type C',
        points: [
          'Excavations 5 feet deep or more need a protective system. An excavation shallower than 5 feet also needs one unless the competent person examines it and finds no indication of a possible cave-in.',
          'Excavations deeper than 20 feet need a protective system designed by a registered professional engineer.',
          'The three options are sloping, shoring, and shielding (trench boxes). Every option must be designed and used for Type C conditions.',
        ],
      },
      {
        title: 'Sloping in Type C Soil',
        points: [
          'The maximum allowable slope in Type C soil is 1.5 horizontal to 1 vertical, about 34 degrees from horizontal, for excavations under 20 feet deep (Appendix B, Table B-1).',
          'Type C has no short-term steeper slope. That exception exists only for Type A soil and is never used by CRS.',
          'Benching is not permitted in Type C soil. Every wall is sloped as one continuous plane at 1.5:1 or flatter.',
          'Work out the top width before you dig: each side moves back 1.5 times the depth. A 10-foot deep trench with a 4-foot bottom needs 15 feet of slope on each side, so the top is 34 feet wide.',
          'If water seeps through the face, the slope must be flattened further or another protective system used.',
        ],
      },
      {
        title: 'Shoring and Shielding in Type C Soil',
        points: [
          'Timber shoring in Type C uses the Type C tables in Appendix C. Those tables require close sheeting, because Type C soil runs between spaced members.',
          'Aluminum hydraulic shoring in Type C must follow the manufacturer\'s tabulated data for Type C and is used with sheeting, such as plywood or timber, behind the cylinders. Never use Type A or B spacing.',
          'Keep the tabulated data at the job site for the whole time the system is in use. If the data does not cover the conditions, the system must be designed by a registered professional engineer.',
          'Install shoring from the top down and remove it from the bottom up, only as backfill progresses. Workers never enter an unprotected trench to install or remove supports.',
          'Trench boxes must be rated for the depth and for Type C soil. Workers stay inside the shield whenever they are in the trench, and nobody is inside while the box is lifted or moved.',
          'A trench box may sit up to 2 feet above the bottom only if it is rated for the full depth and there is no sign of soil loss from behind or below it. When the excavation is sloped above the shield, the shield must extend at least 18 inches above the toe of the slope.',
        ],
      },
      {
        title: 'Access, Spoil, Water, and Atmosphere',
        points: [
          'Trenches 4 feet deep or more need a stairway, ladder, ramp, or other safe exit within 25 feet of lateral travel for every worker. Ladders extend at least 3 feet above the landing.',
          'Keep spoil piles, materials, and equipment at least 2 feet back from the edge, or use retaining devices. Type C walls fail faster under surcharge loads.',
          'Do not work in an excavation with accumulated water unless the competent person has controlled it with dewatering or other precautions, and a qualified person monitors the dewatering equipment.',
          'In excavations deeper than 4 feet where a hazardous atmosphere could exist, test the air before entry and as often as needed. Oxygen below 19.5 percent or above 23.5 percent, or flammable gas at 10 percent of the lower explosive limit or more, means no entry without controls.',
          'Locate and mark utilities before digging, using the 811 one-call system. Expose underground lines by safe methods, and support them once exposed.',
          'Keep heavy equipment back from the edge, use stop logs or barricades where vehicles approach, and never stand under a raised load or digging bucket.',
        ],
      },
    ],
    quiz: [
      {
        q: 'Which soil classification does CRS use for every excavation?',
        options: ['Stable rock', 'Type A', 'Type B', 'Type C'],
        answer: 3,
      },
      {
        q: 'What is the maximum unconfined compressive strength of Type C soil?',
        options: ['0.5 tsf or less', '1.0 tsf', '1.5 tsf or more', '2.5 tsf'],
        answer: 0,
      },
      {
        q: 'What is the maximum allowable slope in Type C soil for an excavation under 20 feet deep?',
        options: ['3/4 horizontal to 1 vertical', '1 horizontal to 1 vertical', '1.5 horizontal to 1 vertical', 'Vertical'],
        answer: 2,
      },
      {
        q: 'About what angle from horizontal is the maximum Type C slope?',
        options: ['34 degrees', '45 degrees', '53 degrees', '63 degrees'],
        answer: 0,
      },
      {
        q: 'Is benching allowed in Type C soil?',
        options: ['Yes, with 4-foot benches', 'Yes, if the soil is cohesive', 'No, benching is not permitted in Type C soil', 'Only for the top 3 feet'],
        answer: 2,
      },
      {
        q: 'A trench is 8 feet deep with a 4-foot bottom, sloped for Type C. How wide is the top?',
        options: ['12 feet', '16 feet', '20 feet', '28 feet'],
        answer: 3,
      },
      {
        q: 'Slope calculator: a Type C trench is 12 feet deep with a 6-foot bottom. Each side slopes back 1.5 times the depth. How wide is the top?',
        options: ['24 feet', '30 feet', '42 feet', '48 feet'],
        answer: 2,
      },
      {
        q: 'At what depth must an excavation have a protective system, unless the competent person finds no sign of a possible cave-in below that depth?',
        options: ['3 feet', '4 feet', '5 feet', '6 feet'],
        answer: 2,
      },
      {
        q: 'Who must design the protective system for an excavation deeper than 20 feet?',
        options: ['The competent person', 'The equipment operator', 'A registered professional engineer', 'The site superintendent'],
        answer: 2,
      },
      {
        q: 'Which of these must be classified as Type C?',
        options: ['Uncracked clay with no water', 'Soil from which water freely seeps', 'Stable rock', 'Cemented hardpan'],
        answer: 1,
      },
      {
        q: 'How does Type C soil respond to the thumb penetration test?',
        options: [
          'It cannot be indented at all',
          'It is indented only with great effort',
          'It is easily penetrated several inches by the thumb',
          'It is indented about one inch with moderate effort',
        ],
        answer: 2,
      },
      {
        q: 'When must the competent person inspect the excavation?',
        options: [
          'Once a week',
          'Before work starts, as needed during the shift, and after rain or other hazard-increasing events',
          'Only after a cave-in',
          'Only when the client asks',
        ],
        answer: 1,
      },
      {
        q: 'What is required behind aluminum hydraulic shoring in Type C soil?',
        options: ['Nothing', 'Sheeting such as plywood or timber, per the manufacturer\'s Type C data', 'A tarp', 'Spray paint marks'],
        answer: 1,
      },
      {
        q: 'How far back from the edge must spoil piles be kept?',
        options: ['At least 6 inches', 'At least 1 foot', 'At least 2 feet', 'There is no requirement'],
        answer: 2,
      },
      {
        q: 'In a trench 4 feet deep or more, how far may a worker have to travel to reach a ladder or other exit?',
        options: ['No more than 25 feet', 'No more than 50 feet', 'No more than 75 feet', 'No more than 100 feet'],
        answer: 0,
      },
      {
        q: 'How far above the toe of the slope must a trench box extend when the excavation is sloped above it?',
        options: ['6 inches', '12 inches', '18 inches', '36 inches'],
        answer: 2,
      },
      {
        q: 'Which oxygen reading means no entry without controls?',
        options: ['20.9 percent', '20.0 percent', '19.5 percent to 23.5 percent', 'Below 19.5 percent'],
        answer: 3,
      },
      {
        q: 'How is shoring installed and removed?',
        options: [
          'Installed bottom up, removed top down',
          'Installed top down, removed bottom up as backfill progresses',
          'In any order, if done quickly',
          'Removed all at once before backfill',
        ],
        answer: 1,
      },
      {
        q: 'Workers are inside a trench box when the excavator operator needs to move it. What happens?',
        options: [
          'They ride inside the box',
          'They hold the side walls while it moves',
          'Everyone exits before the box is lifted or moved',
          'Only the spotter stays inside',
        ],
        answer: 2,
      },
    ],
    passMin: 17,
  },
  {
    slug: 'articulated-trucks',
    title: 'Articulated Haul Trucks',
    summary: 'Inspections, mounting, the articulation pinch zone, slopes, and dumping.',
    modules: [
      {
        title: 'Before You Operate',
        points: [
          'Do a walkaround inspection before every shift: tires, leaks, lights, horn, backup alarm, brakes, steering, and the articulation and oscillation joints. Report defects before operating.',
          'Mount and dismount facing the machine using three points of contact. Never jump off.',
          'Wear your seatbelt any time the machine is moving.',
        ],
      },
      {
        title: 'The Articulation Pinch Zone',
        points: [
          'Never stand or walk between the front and rear frames while the engine is running. The frames can close suddenly when the truck steers.',
          'Before maintenance near the hitch, install the steering or articulation lock, set the parking brake, and lock out the machine.',
        ],
      },
      {
        title: 'Haul Roads, Slopes, and Dumping',
        points: [
          'Travel straight up or straight down slopes. Do not travel across a slope, because that raises the risk of a rollover.',
          'Dump only on firm, level ground with the truck straight, not articulated. Use berms and a spotter at edges.',
          'Know your blind spots. Make eye contact with ground workers before moving, and sound the horn before starting and reversing.',
        ],
      },
    ],
    quiz: [
      {
        q: 'Where must you never stand while the engine is running?',
        options: ['Beside the cab', 'Between the front and rear frames', 'Behind the truck at a distance'],
        answer: 1,
      },
      {
        q: 'How should you travel on a slope?',
        options: ['Across the slope', 'Straight up or straight down', 'Diagonally at speed'],
        answer: 1,
      },
      {
        q: 'How do you mount and dismount the machine?',
        options: ['Jump from the last step', 'Facing the machine with three points of contact', 'Facing away for visibility'],
        answer: 1,
      },
      {
        q: 'What must be done before maintenance near the hitch?',
        options: ['Leave the engine idling', 'Install the articulation lock and lock out the machine', 'Nothing special'],
        answer: 1,
      },
    ],
    passMin: 3,
  },
  {
    slug: 'data-center-electrical',
    title: 'Electrical Safety for Data Centers',
    summary: 'NFPA 70E basics, lockout/tagout, test before touch, arc flash, and stored energy.',
    modules: [
      {
        title: 'Electrically Safe Work',
        points: [
          'Treat every conductor and circuit as energized until you have verified it is de-energized and locked out.',
          'Only qualified persons may work on or near exposed energized parts. Energized work requires an approved energized work permit.',
        ],
      },
      {
        title: 'Lockout/Tagout and Test Before Touch',
        points: [
          'Apply your own lock and tag at every energy isolation point. Never remove another person’s lock.',
          'Verify absence of voltage with the live-dead-live method: test the meter on a known live source, test the circuit, then test the meter on the live source again.',
        ],
      },
      {
        title: 'Arc Flash and Stored Energy',
        points: [
          'Read the arc flash label on the equipment. Stay outside the arc flash boundary unless you are qualified and wearing the PPE the label requires.',
          'UPS systems, battery strings, capacitors, and generators can stay energized after upstream breakers are open. Isolate every source.',
          'In data centers, coordinate all electrical work through the approved method of procedure (MOP) so you do not take down critical loads.',
        ],
      },
    ],
    quiz: [
      {
        q: 'How should you treat a circuit until it is verified and locked out?',
        options: ['As de-energized', 'As energized', 'As low voltage'],
        answer: 1,
      },
      {
        q: 'What is the live-dead-live method?',
        options: [
          'Testing the meter on a known source before and after testing the circuit',
          'Touching the conductor with a glove',
          'Switching the breaker on and off',
        ],
        answer: 0,
      },
      {
        q: 'Which equipment can stay energized after the upstream breaker is open?',
        options: ['UPS and battery systems', 'Light switches only', 'None'],
        answer: 0,
      },
      {
        q: 'Whose lock can you remove?',
        options: ['Any lock, if the job is done', 'Only your own', "Your supervisor's"],
        answer: 1,
      },
    ],
    passMin: 3,
  },
  {
    slug: 'mission-critical',
    title: 'Mission Critical Operations',
    summary: 'Uptime, redundancy, MOPs, change control, and working in live facilities.',
    modules: [
      {
        title: 'Why Mission Critical Is Different',
        points: [
          'Mission critical facilities, such as data centers, hospitals, and utilities, must stay running. A single mistake can cause an outage that affects thousands of people.',
          'Redundancy (N+1, 2N) protects uptime only if everyone keeps the redundant paths available. Never defeat a redundant system without approval.',
        ],
      },
      {
        title: 'Procedures and Change Control',
        points: [
          'No work starts on live systems without an approved method of procedure (MOP) and the required change approvals.',
          'Follow the MOP step by step. If something does not match the MOP, stop, put the system in a safe state, and escalate. Do not improvise.',
          'Know the emergency operating procedures (EOPs) and the escalation contacts for your site.',
        ],
      },
      {
        title: 'Working in a Live Facility',
        points: [
          'Follow site access control. Badge in, escort visitors, and never prop open secured doors.',
          'Do not touch, label, or move equipment outside your approved scope, including cable, breakers, and emergency power off (EPO) buttons.',
        ],
      },
    ],
    quiz: [
      {
        q: 'What is required before working on a live system?',
        options: ['A verbal okay', 'An approved MOP and change approval', 'Nothing if it is quick'],
        answer: 1,
      },
      {
        q: 'What should you do if conditions do not match the MOP?',
        options: ['Improvise', 'Stop, make it safe, and escalate', 'Skip that step'],
        answer: 1,
      },
      {
        q: 'What does N+1 redundancy mean?',
        options: ['One extra component beyond what is needed', 'No backup', 'Half capacity'],
        answer: 0,
      },
      {
        q: 'Which is correct site access behavior?',
        options: ['Prop doors for coworkers', 'Badge in and never prop secured doors', 'Share badges'],
        answer: 1,
      },
    ],
    passMin: 3,
  },
  {
    slug: 'commissioning',
    title: 'Commissioning',
    summary: 'Commissioning levels, testing, documentation, and safety during integrated testing.',
    modules: [
      {
        title: 'The Commissioning Levels',
        points: [
          'Level 1: factory witness testing. Level 2: delivery and installation inspection. Level 3: pre-functional checks and startup. Level 4: functional performance testing. Level 5: integrated systems testing (IST).',
          'Each level must pass before the next begins. Skipping a level hides problems until they are harder and more dangerous to fix.',
        ],
      },
      {
        title: 'Documentation',
        points: [
          'Record every test result on the approved script or checklist, including readings, time, and witnesses.',
          'Log every deficiency in the issues log with a clear description, owner, and photo, then track it until it is closed.',
        ],
      },
      {
        title: 'Safety During Testing',
        points: [
          'Integrated systems testing uses load banks and failure simulations. Respect barricades, exclusion zones, and the test director’s instructions.',
          'Hot exhaust from load banks and energized test connections are serious hazards. Stay clear unless your role requires you to be there.',
        ],
      },
    ],
    quiz: [
      {
        q: 'Which commissioning level is integrated systems testing?',
        options: ['Level 2', 'Level 3', 'Level 5'],
        answer: 2,
      },
      {
        q: 'Where should a deficiency be recorded?',
        options: ['In a text message', 'In the issues log with an owner', 'Nowhere until it is fixed'],
        answer: 1,
      },
      {
        q: 'Who directs activity during integrated systems testing?',
        options: ['Whoever is nearest', 'The test director', 'Any vendor'],
        answer: 1,
      },
      {
        q: 'Why should each level pass before the next begins?',
        options: [
          'To hide problems',
          'Because skipped issues are harder and more dangerous to fix later',
          'It does not matter',
        ],
        answer: 1,
      },
    ],
    passMin: 3,
  },
]
