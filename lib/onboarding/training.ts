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
