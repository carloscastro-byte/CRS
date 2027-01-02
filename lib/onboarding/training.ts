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
    slug: 'lift-station-supervision',
    title: 'Lift Station Construction and Supervision (Expert)',
    summary:
      'Expert course for CRS consultants: how a sewer lift station works and how to supervise every phase of the build, from excavation and wet well installation to bypass pumping, startup, and closeout.',
    modules: [
      {
        title: 'How a Lift Station Works',
        points: [
          'Gravity sewers flow downhill. When the terrain or the depth of the line makes gravity flow impractical, a lift station collects the wastewater in a wet well and pumps it through a pressurized force main to a higher manhole or to the treatment plant.',
          'Level controls (floats, a submersible pressure transducer, or an ultrasonic/radar sensor) measure the wet well level. At the pump-on level the lead pump starts, at the pump-off level it stops, and if inflow keeps rising the lag pump starts. A high-level alarm warns of an impending overflow.',
          'Stations alternate the lead pump after every cycle so run hours and wear stay even across pumps.',
          'Stations are designed for firm pumping capacity: peak flow must be handled with the largest pump out of service. In Texas, lift station design is governed by TCEQ 30 TAC Chapter 217, and City of Houston projects also follow the City’s design and construction standards.',
          'A lift station failure means a sanitary sewer overflow (SSO): raw sewage in streets, homes, or waterways, regulatory reporting, and fines. Everything on this project exists to prevent that.',
        ],
      },
      {
        title: 'Components You Will Supervise',
        points: [
          'Wet well: a precast concrete, cast-in-place, or fiberglass structure that receives flow and houses the submersible pumps. It needs a corrosion-resistant interior coating or liner because sewer gases (hydrogen sulfide) form sulfuric acid that eats concrete.',
          'Submersible pumps sit on a discharge elbow bolted to the wet well floor and are raised and lowered on stainless steel guide rails, so a pump can be pulled for service without anyone entering the wet well.',
          'Valve vault: holds a check valve on each pump discharge followed by an isolation valve (plug or gate valve), so the check valve can be isolated and serviced. Some stations use an above-ground valve assembly instead.',
          'Force main: pressurized pipe (ductile iron, PVC, or HDPE) with air release valves at high points, thrust restraint at bends, and tracer wire on non-metallic pipe.',
          'Control panel, SCADA/telemetry, backup generator with automatic transfer switch, odor control where specified, site lighting, fencing, gates, and an all-weather access drive for the vacuum truck and crane.',
        ],
      },
      {
        title: 'The CRS Consultant Role and Preconstruction',
        points: [
          'As a CRS consultant you are the owner’s and the project’s eyes on site. You verify that the contractor builds to the plans, specifications, and safety requirements, and you document what happened every day. You do not direct the contractor’s means and methods, but you do stop work when you see imminent danger or nonconforming work.',
          'Before mobilization, know the plan set, specifications, approved submittals (pumps, wet well, valves, coatings, electrical gear), the geotechnical report, the shoring and dewatering designs, the bypass pumping plan, and the traffic control plan.',
          'Confirm Texas 811 locates are current and that existing utilities near the excavation are potholed and marked. Confirm the SWPPP and erosion controls are installed before ground disturbance.',
          'Hold a preconstruction safety meeting that covers the excavation plan, confined space plan, crane and critical lift plan, bypass plan, emergency contacts, and the nearest hospital.',
        ],
      },
      {
        title: 'Excavation, Shoring, and Dewatering',
        points: [
          'Lift station excavations are usually deeper than 20 feet. OSHA 29 CFR 1926.652 requires protective systems for excavations deeper than 20 feet to be designed by a registered professional engineer. Keep the stamped shoring design on site and verify the installed system matches it.',
          'Common systems are driven steel sheet piling with walers and struts, slide rail systems, and cofferdams. A standard trench box is only used within its tabulated depth rating and never in place of an engineered system.',
          'CRS treats all soil as Type C. Houston’s clays, sands, and high groundwater make that the right assumption.',
          'A competent person inspects the excavation and protective system before each shift, after rain, and after any event that changes conditions. Watch for tension cracks, bulging sheets, water or soil running through sheet interlocks, and movement of nearby structures.',
          'Dewatering (well points or deep wells) keeps groundwater below the excavation floor. Sand boiling at the bottom, heave, or running soil means the excavation is unstable: get everyone out and call the engineer.',
          'Keep spoil and equipment at least 2 feet from the edge, and keep surcharge loads (cranes, concrete trucks, spoil piles) outside the distance the shoring engineer allowed. Provide a ladder or other safe exit within 25 feet of lateral travel in any excavation 4 feet or deeper.',
        ],
      },
      {
        title: 'Wet Well Installation: Open Cut vs. Caisson',
        points: [
          'Open cut: the excavation is shored and dewatered to full depth, a base slab or leveling course is placed, and precast sections are set by crane with joint sealant between sections. Verify base elevation, plumbness, orientation of inlet and discharge openings, and joint sealing.',
          'Sinking caisson: the wet well is built at or near grade on a steel cutting edge, then soil is excavated from inside so the structure sinks under its own weight. More sections are added as it sinks. This method reduces shoring and dewatering in poor soils and high groundwater.',
          'During caisson sinking, monitor plumbness and elevation continuously. Corrections are easy early and very difficult late. Once at grade, a tremie concrete seal is placed under water to close the bottom before the well is dewatered.',
          'Check buoyancy. An empty wet well in high groundwater can float. Verify the anti-flotation design (base slab extension, weight, or anchors) is built as shown before dewatering stops.',
          'Pipe penetrations must use the specified flexible connectors or link seals so the station can settle without cracking pipes. Inspect coatings or liners for holidays (pinholes) before the pumps go in.',
        ],
      },
      {
        title: 'Bypass Pumping and Live Sewer Tie-ins',
        points: [
          'When an existing station or live sewer is being replaced or connected, flow must be bypassed around the work. The bypass plan defines the design peak flow, pump sizes, suction and discharge routes, plugs, and monitoring.',
          'Provide 100 percent standby: at least one backup pump equal to the largest duty pump, installed and ready to run. Bypass pumps need fuel, spill containment, noise control where required, and someone checking them at the interval the plan sets, including nights and weekends.',
          'Use pressure-rated discharge hose or pipe with restrained joints, protect crossings from traffic, and set a high-level alarm upstream so a pump failure is caught before sewage overflows.',
          'Inflatable plugs hold back enormous pressure. Never stand in line with a plug while it is inflating or under load, and follow the manufacturer’s pressure and bypass-relief requirements.',
          'If an SSO happens, contain it, stop the source, and notify the owner immediately. In Texas the permittee must report it to TCEQ within 24 hours and in writing within 5 days. Document times, estimated volume, and cleanup with photos.',
        ],
      },
      {
        title: 'Confined Space and Sewer Atmospheres',
        points: [
          'A wet well, valve vault, or manhole is a permit-required confined space under OSHA 29 CFR 1926 Subpart AA. Entry requires a written permit, an entry supervisor, a trained attendant who stays outside, and a rescue plan that works without sending another person in.',
          'Test the atmosphere before and during entry in this order: oxygen first, then flammable gases, then toxic gases. Acceptable conditions are oxygen between 19.5 and 23.5 percent, flammable gas below 10 percent of the lower flammable limit, and toxic gases below their exposure limits.',
          'Hydrogen sulfide is the primary killer in sewer work. It smells like rotten eggs at low levels, but at high levels it deadens your sense of smell, so odor is never a safe test. Use a calibrated, bump-tested four-gas meter and keep it running during the entire entry.',
          'Use continuous forced-air ventilation, retrieval equipment (tripod and winch with a full-body harness) for vertical entries, and lock out pumps, valves, and inflow before anyone goes in.',
          'Most confined space deaths are would-be rescuers. If an entrant collapses, do not go in. Call 911, start non-entry retrieval, and wait for trained rescue.',
        ],
      },
      {
        title: 'Pumps, Piping, Valves, and the Force Main',
        points: [
          'Verify pump model, impeller, horsepower, voltage, and cable length match the approved submittal. Check that guide rails are plumb, aligned, and anchored per the manufacturer, and that the pump seats fully on the discharge elbow.',
          'Confirm valve type, orientation, and pressure rating. A check valve installed backward or a plug valve left closed will stop the station at startup.',
          'For the force main, inspect bedding, pipe material, joint restraint or thrust blocks at every bend and fitting, air release valves at high points, depth of cover, and tracer wire continuity.',
          'Witness the hydrostatic pressure and leakage test at the specified pressure and duration (AWWA C600 for ductile iron, C605 for PVC, or the project specification). Record gauge readings, start and end times, and makeup water.',
          'HDPE fusion joints need fusion logs with heater temperature, interfacial pressure, and cooling time for every joint.',
        ],
      },
      {
        title: 'Electrical, Controls, and Standby Power',
        points: [
          'Wet wells are typically classified hazardous locations (Class I, Division 1 under NFPA 820) unless continuously ventilated. Wiring and equipment there must be rated for the classification, and conduits leaving the wet well need sealing fittings so gas cannot travel to the control panel.',
          'Level controls, alarm setpoints, lead-lag alternation, and SCADA signals must match the control narrative. Verify high-level and pump-fail alarms actually reach the owner’s monitoring system.',
          'The generator and automatic transfer switch must start and carry the station under load. Check fuel, day tank, and containment.',
          'Lockout/tagout every energy source before work on pumps or panels. Energized work follows NFPA 70E with an energized work permit, arc-flash PPE, and qualified electricians only.',
        ],
      },
      {
        title: 'Crane Work and Critical Lifts',
        points: [
          'Precast wet well sections, pumps, and valve assemblies are heavy lifts. Crane work follows OSHA 29 CFR 1926 Subpart CC with a qualified rigger and a qualified signal person.',
          'CRS treats any lift over 75 percent of the crane’s rated capacity at that radius, any tandem lift, or any lift near an open excavation as a critical lift with a written lift plan.',
          'Verify crane setup against the shoring engineer’s surcharge limits. Outriggers near a shored excavation can overload the wall.',
          'Keep at least 20 feet from power lines up to 350 kV unless the utility has de-energized them or the OSHA clearance procedures are followed. No one stands under a suspended load or inside the excavation while a section is being lowered.',
        ],
      },
      {
        title: 'Testing, Startup, and Closeout',
        points: [
          'Vacuum test precast wet wells and manholes (ASTM C1244) or perform the specified exfiltration test before backfill.',
          'Startup is witnessed by the pump manufacturer’s representative, the electrician, the contractor, and the owner. Verify rotation, amp draw on each phase against nameplate full-load amps, vibration, noise, and that each pump cycles on and off at the correct levels.',
          'Perform a drawdown test: time the level drop between two known elevations with inflow measured to confirm each pump’s actual flow against its pump curve.',
          'Test alarm callouts, generator transfer under load, and SCADA. Only then is flow switched from bypass to the new station, and bypass stays available until the station proves itself.',
          'Closeout includes punch list, as-built drawings, O&M manuals, warranties, spare parts, owner training, final grading, paving, fencing, and SWPPP termination.',
        ],
      },
      {
        title: 'Daily Supervision and Documentation',
        points: [
          'Write a daily report every day: weather, crews and equipment, work performed, inspections, tests witnessed, deliveries, visitors, delays, and safety observations.',
          'Photograph work that will be buried or covered before it is covered: bedding, joints, thrust restraint, penetrations, coatings, and rebar.',
          'Record excavation inspections, confined space permits, gas meter readings, bypass checks, and lift plans. If it is not documented, it did not happen.',
          'Lead or attend the daily toolbox talk and use your stop-work authority without hesitation when conditions are unsafe. Report nonconforming work to your CRS supervisor and the owner in writing the same day.',
        ],
      },
    ],
    quiz: [
      {
        q: 'Why does a sewer system need a lift station?',
        options: [
          'To treat wastewater before it reaches the plant',
          'To raise wastewater where gravity flow is not practical so it can be pumped through a force main',
          'To store stormwater during heavy rain',
          'To filter solids out of the sewer',
        ],
        answer: 1,
      },
      {
        q: 'What does "firm pumping capacity" mean?',
        options: [
          'The combined capacity of all pumps running together',
          'The capacity of the smallest pump',
          'The station can handle peak flow with the largest pump out of service',
          'The capacity at average daily flow',
        ],
        answer: 2,
      },
      {
        q: 'Why do stations alternate the lead pump?',
        options: [
          'To equalize run hours and wear across the pumps',
          'To save electricity',
          'To reduce odor',
          'Because only one pump can be wired at a time',
        ],
        answer: 0,
      },
      {
        q: 'In the valve vault, what is the correct order on each pump discharge?',
        options: [
          'Isolation valve, then check valve',
          'Check valve, then isolation (plug or gate) valve, so the check valve can be isolated',
          'Only an air release valve',
          'Two check valves in series',
        ],
        answer: 1,
      },
      {
        q: 'Why are submersible pumps mounted on guide rails and a discharge elbow?',
        options: [
          'To increase pump flow',
          'So pumps can be removed and reinstalled without anyone entering the wet well',
          'To reduce vibration only',
          'Guide rails are only decorative',
        ],
        answer: 1,
      },
      {
        q: 'Where are air release valves placed on a force main?',
        options: ['At low points', 'At high points', 'Only at the pump discharge', 'Only at the receiving manhole'],
        answer: 1,
      },
      {
        q: 'The wet well excavation will be 26 feet deep. What does OSHA require for the protective system?',
        options: [
          'A standard trench box is enough',
          'Sloping at 1:1',
          'A protective system designed by a registered professional engineer',
          'No protection if the soil is clay',
        ],
        answer: 2,
      },
      {
        q: 'During excavation you see sand boiling up through the bottom of the shored pit. What do you do?',
        options: [
          'Keep working and pump faster',
          'Get everyone out of the excavation and contact the engineer; the bottom is unstable',
          'Cover it with gravel and continue',
          'Note it in the daily report tomorrow',
        ],
        answer: 1,
      },
      {
        q: 'How far must spoil piles be kept from the edge of the excavation at minimum?',
        options: ['6 inches', '1 foot', '2 feet', 'There is no requirement'],
        answer: 2,
      },
      {
        q: 'How does a sinking caisson wet well reach its final depth?',
        options: [
          'It is lowered by crane into a fully shored pit',
          'It is built near grade on a cutting edge, and soil is excavated from inside so it sinks under its own weight',
          'It is pushed down by hydraulic jacks only',
          'It is poured in place at the bottom of the excavation',
        ],
        answer: 1,
      },
      {
        q: 'What closes the bottom of a caisson before it is dewatered?',
        options: ['Compacted sand', 'A tremie concrete seal placed under water', 'A steel plate', 'A geotextile liner'],
        answer: 1,
      },
      {
        q: 'What is the flotation risk for a wet well in high groundwater?',
        options: [
          'There is none once the concrete cures',
          'An empty wet well can float, so the anti-flotation design must be built before dewatering stops',
          'Only fiberglass wet wells can float',
          'Flotation only happens during pump startup',
        ],
        answer: 1,
      },
      {
        q: 'How much standby capacity must a bypass pumping system have?',
        options: [
          'None if the pumps are new',
          '50 percent of peak flow',
          'At least one backup pump equal to the largest duty pump, installed and ready',
          'A backup pump stored at the yard',
        ],
        answer: 2,
      },
      {
        q: 'A bypass pump fails overnight and sewage overflows. In Texas, how fast must the SSO be reported to TCEQ?',
        options: [
          'Within 24 hours, with a written report within 5 days',
          'Within 30 days',
          'Only if it reaches a waterway',
          'At the next monthly report',
        ],
        answer: 0,
      },
      {
        q: 'What is the correct order for testing a confined space atmosphere?',
        options: [
          'Toxic, flammable, oxygen',
          'Flammable, oxygen, toxic',
          'Oxygen, flammable, toxic',
          'Any order is fine',
        ],
        answer: 2,
      },
      {
        q: 'What is the acceptable oxygen range for confined space entry?',
        options: ['16 to 21 percent', '19.5 to 23.5 percent', '21 to 25 percent', 'Above 15 percent'],
        answer: 1,
      },
      {
        q: 'Why is the smell of hydrogen sulfide not a safe warning?',
        options: [
          'It has no smell at all',
          'At high concentrations it deadens your sense of smell',
          'It only smells when mixed with methane',
          'It smells sweet, so people ignore it',
        ],
        answer: 1,
      },
      {
        q: 'An entrant collapses inside the wet well. What is the correct response?',
        options: [
          'The attendant goes in immediately to pull them out',
          'Lower a second worker without a harness',
          'Do not enter; call 911, start non-entry retrieval, and wait for trained rescue',
          'Turn off the ventilation fan',
        ],
        answer: 2,
      },
      {
        q: 'Why do conduits leaving a wet well need sealing fittings?',
        options: [
          'To keep rodents out',
          'To stop explosive gas from traveling through the conduit to the control panel',
          'To reduce voltage drop',
          'They are optional',
        ],
        answer: 1,
      },
      {
        q: 'Under CRS policy, which lift requires a written critical lift plan?',
        options: [
          'Any lift over 75 percent of the crane’s rated capacity at that radius',
          'Only lifts over 50 tons',
          'Only tandem lifts with two cranes of different sizes',
          'No lifts need written plans',
        ],
        answer: 0,
      },
      {
        q: 'The crane will set up near the shored excavation. What must you verify?',
        options: [
          'Only that the operator is certified',
          'That the outrigger loads are within the shoring engineer’s surcharge limits',
          'That the crane is painted with company colors',
          'Nothing, because shoring is designed for any load',
        ],
        answer: 1,
      },
      {
        q: 'What is the minimum clearance from power lines up to 350 kV for crane operations without other protective measures?',
        options: ['5 feet', '10 feet', '20 feet', '50 feet'],
        answer: 2,
      },
      {
        q: 'During startup, pump 2 runs but the wet well level barely drops and amps are low. What is the most likely cause?',
        options: [
          'The pump is rotating backward or a discharge valve is closed',
          'The generator is too large',
          'The float is too long',
          'The station is working correctly',
        ],
        answer: 0,
      },
      {
        q: 'What does a drawdown test confirm?',
        options: [
          'The wet well is watertight',
          'Each pump’s actual flow compared to its pump curve',
          'The generator fuel level',
          'The force main pressure rating',
        ],
        answer: 1,
      },
      {
        q: 'Which work must be photographed before it is covered?',
        options: [
          'Only the finished fence',
          'Bedding, joints, thrust restraint, penetrations, and coatings',
          'Nothing; as-builts are enough',
          'Only work that failed inspection',
        ],
        answer: 1,
      },
    ],
    passMin: 21,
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
