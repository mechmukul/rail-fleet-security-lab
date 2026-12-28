// The cheatsheets: one for each folder of the course, and four that cross it.
// Numbers come from the recorded lab run, from model.ts or from the lessons. tests/site.test.ts checks them.
import { minimumLifetime } from '../model';
import { COURSE } from '../nav/course';
import type { Sheet } from '../site/types';

const colour = (name: string): string => COURSE.find((f) => f.name === name)!.colour;
type Source = [name: string, href: string];
const STEP: Source = ['step-ca documentation', 'https://smallstep.com/docs/step-ca/renewal/'];

const station: Sheet = {
  id: 'the-station', title: 'The Station', folder: colour('The Station'), icon: 'home', hue: 'blue',
  blurb: 'Tickets, a welcome page and a gate: what each one checks, and what a copy can do.',
  flow: { title: 'How a ticket works', note: 'The code is the ticket. The rest is paper.', steps: [['Choose', 'You pick a journey.'], ['Pay', 'The bank says yes.'], ['Issue', 'The service seals a code.'], ['Show', 'You hold it at the gate.'], ['Check', 'Three questions.'], ['Remember', 'The gate notes that it was used.']] },
  sections: [
    { title: 'Buying safely', icon: 'file', hue: 'blue', lesson: 'Buying a Ticket', cards: [
      { title: 'Real or copy?', table: { head: ['Can be copied', 'Cannot be copied'], rows: [['Logo, colours and text', 'The exact address'], ['A padlock in the browser', 'Your own habit of typing the address'], ['A good discount', 'A real ticket that opens a gate']], see: [['Buying a Ticket/fake/1'], [], ['The Ticket Gate/normal/3']] } },
      { title: 'If you paid on a copy', points: ['Call your bank first. It can stop the card.', 'Tell the railway. **Your call may be the first sign they get.**', 'Keep the address and the time.'], see: ['Buying a Ticket/fake/3'] },
      { title: 'When the system is down', points: ['A fault and an attack look the same in the first minutes.', 'Use the manual way, and look for the cause at the same time.', 'App and till can fail together, if both need one computer.'], see: ['Buying a Ticket/down/1', 'Buying a Ticket/office/3'] },
    ] },
    { title: 'Station Wi-Fi', icon: 'signal', hue: 'amber', lesson: 'Station Wi-Fi', cards: [
      { title: 'Three facts', points: ['A network name can be used by anyone nearby.', 'A **supplier** often runs the welcome page.', 'One account changed the page at 19 stations.'], see: ['Station Wi-Fi/normal/1', 'Station Wi-Fi/incident/3'] },
      { title: 'What helps', rows: [['Second sign-in step', 'A stolen password is not enough'], ['Second person', 'Nobody changes everything alone'], ['One station first', 'A mistake stays small'], ['Approved copy', 'A change is noticed']], see: ['Station Wi-Fi/incident/2'] },
    ] },
    { title: 'The gate', icon: 'quiz', hue: 'green', lesson: 'The Ticket Gate', cards: [
      { title: 'Three questions', table: { head: ['Question', 'Stops'], rows: [['Did someone we trust issue it?', 'A forged ticket'], ['Is it in date?', 'An old ticket'], ['Has it been used?', 'A copied ticket']], see: [['The Ticket Gate/normal/2'], [], ['The Ticket Gate/incident/3']] } },
      { title: 'Keep in mind', warn: 'The gate can see that there is a copy. It cannot see which of the two people is honest. Staff still have to help.', see: ['The Ticket Gate/incident/3'] },
    ] },
  ],
};

const train: Sheet = {
  id: 'the-train', title: 'The Train', folder: colour('The Train'), icon: 'train', hue: 'violet',
  blurb: 'How a train proves its name, what a certificate says, and why a list can open a door.',
  flow: { title: 'How a train proves its name', note: 'The key stays on the train the whole time.', steps: [['Claim', 'I am Train 02.'], ['Ask', 'Sign this new number.'], ['Sign', 'With the private key.'], ['Compare', 'With the public half.'], ['Look up', 'Which name has this key?'], ['Accept', 'Or refuse, and write it down.']] },
  sections: [
    { title: 'Identity', icon: 'key', hue: 'violet', lesson: 'Proving Identity', cards: [
      { title: 'Claim and proof', table: { head: ['Only a claim', 'A proof'], rows: [['A name', 'A signature on a new number'], ['A serial number', 'A certificate, together with its key'], ['A network address', 'Both of the above']], see: [['Proving Identity/normal/3'], ['The Certificate/normal/2'], ['Proving Identity/incident/1']] } },
      { title: 'Two halves of a key', rows: [['Private', 'Signs. Never leaves the train.'], ['Public', 'Checks. Written in the certificate.']], see: ['Proving Identity/normal/3'] },
    ] },
    { title: 'The certificate', icon: 'file', hue: 'blue', lesson: 'The Certificate', cards: [
      { title: 'What is on it', rows: [['Name', 'Train 02'], ['Key', 'The public half'], ['End date', 'After this it is refused'], ['Seal', 'Breaks if a letter changes']], see: ['The Certificate/normal/2'] },
      { title: 'If somebody copies it', points: ['Nothing is missing, so nobody notices.', 'Only being in **two places** looks odd.', 'The end date stops the copy, unless the thief can renew.'], see: ['The Certificate/incident/1', 'The Certificate/incident/3'] },
    ] },
    { title: 'Doors and devices', icon: 'shield', hue: 'green', lesson: 'The Doors', cards: [
      { title: 'A list can be dangerous', points: ['The platform list decides which doors open.', 'Check the seal **before** you use it.', 'Keep the last good list, so that refusing is safe.'], see: ['The Doors/incident/1', 'The Doors/incident/3'] },
      { title: 'A camera that talks too much', points: ['The picture can be fine. Look at the network.', 'Know the normal addresses of each device.', 'Cut off one device, and not the train.'], see: ['On Board/incident/2', 'On Board/incident/3'] },
    ] },
  ],
};

const control: Sheet = {
  id: 'the-control-room', title: 'Control Room', folder: colour('Control Room'), icon: 'siren', hue: 'amber',
  blurb: 'Trains that go dark, and how a SOC moves from an alert to an answer.',
  flow: { title: 'The SOC line', note: 'It ends where it starts.', steps: [['Notice', 'Something is unusual.'], ['Check', 'Is it real?'], ['Ask', 'What does the train need?'], ['Contain', 'Stop it from spreading.'], ['Recover', 'Bring the service back.'], ['Learn', 'Repair the cause.']] },
  sections: [
    { title: 'When a train goes dark', icon: 'signal', hue: 'violet', lesson: 'Into the Tunnel', cards: [
      { title: 'One comparison', table: { head: ['Days left', 'Days away', 'Result'], rows: [['5', '3', 'It renews itself.'], ['5', '8', 'It is refused.']], see: [['Into the Tunnel/normal/3'], ['Into the Tunnel/incident/3']] } },
      { title: 'Warn early', points: ['**Silent** and **ending soon** are two harmless facts. Together they are a warning.', 'On day one there is still time to act.', 'After the end date, only a visit helps.'], see: ['Into the Tunnel/incident/2'] },
    ] },
    { title: 'Working an alert', icon: 'quiz', hue: 'amber', lesson: 'The SOC', cards: [
      { title: 'Five questions', points: ['What exactly did we see, and where?', 'Is there a harmless reason, and who can confirm it?', 'What else happened to the same train, account or place?', 'What could it reach next?', 'Who must agree before we stop anything?'], see: ['The SOC/normal/2'] },
      { title: 'Close, plan or act', table: { head: ['Choice', 'When'], rows: [['Close it', 'It is explained, and someone confirmed it.'], ['Plan it', 'It needs work, but it can wait for the day.'], ['Act now', 'Someone is inside, or people lose money or safety.']] } },
      { title: 'On a railway', warn: 'Ask operations before you cut off something on a running train. The quickest answer can be the wrong one.', see: ['The SOC/normal/3'] },
    ] },
    { title: 'Joining events', icon: 'split', hue: 'blue', lesson: 'The SOC', cards: [
      { title: 'What to compare', rows: [['Name', 'The same train or account'], ['Place', 'Two places at once'], ['Time', 'Minutes apart'], ['Order', 'A sign-in, and then a change']], see: ['The SOC/incident/2'] },
      { title: 'Why it is hard', points: ['One attack leaves marks in several systems.', 'The systems use different names and clocks.', 'Real logs are sensitive, so there is little shared data to practise with.'], links: [['Review of multi-step attacks', 'https://doi.org/10.1002/spy2.70151'], ['Study of event-log research', 'https://doi.org/10.1007/s10207-026-01294-2']] },
    ] },
  ],
};

const human: Sheet = {
  id: 'the-human-side', title: 'The Human Side', folder: colour('The Human Side'), icon: 'talk', hue: 'green',
  blurb: 'What 114 studies looked at, and how to practise without hurting anyone.',
  flow: { title: 'A useful exercise', note: 'An hour is enough for a small one.', steps: [['Question', 'What do we want to know?'], ['Model', 'Build only what it needs.'], ['Story', 'What goes wrong first?'], ['Play', 'People decide with little information.'], ['Write', 'What was slow or unclear?'], ['Change', 'Fix one thing and repeat.']] },
  sections: [
    { title: 'What was studied', icon: 'number', hue: 'blue', lesson: 'The Research', cards: [
      { title: '114 railway security studies', wide: true, table: { head: ['Subject', 'Share'], rows: [['Control systems', '51.8%'], ['Other approaches', '14.9%'], ['Networks', '14%'], ['Data protection', '12.3%'], ['Awareness and training', '7%']], see: [['The Research/control/2'], ['The Research/other/2'], ['The Research/network/2'], ['The Research/data/2'], ['The Research/people/2']] }, links: [['Railway security review', 'https://doi.org/10.1016/j.compeleceng.2026.110994']] },
      { title: 'How to read this', warn: 'A small share shows where researchers looked. It does not show what is important.', see: ['The Research/people/3'] },
    ] },
    { title: 'People', icon: 'talk', hue: 'green', lesson: 'The Research', cards: [
      { title: 'Who notices what', rows: [['Station staff', 'A strange page, a repeated ticket'], ['Drivers', 'A picture that is not live'], ['Engineers', 'A unit that is missing'], ['Passengers', 'A copied site']], see: ['The Equipment/dco/2', 'Buying a Ticket/fake/3'] },
      { title: 'Make reporting easy', points: ['One number or one button.', 'Say thank you, also for a false alarm.', 'Tell people what happened with their report.'] },
    ] },
    { title: 'Practising', icon: 'practice', hue: 'amber', lesson: 'Practising Safely', cards: [
      { title: 'Why a model', points: ['You can break it on purpose.', 'You can repeat the same hour.', 'You know the right answer, so you can measure yourself.'], see: ['Practising Safely/normal/1'] },
      { title: 'Always write down', warn: 'What does the model leave out? A result from a model is true for the model first.', see: ['Practising Safely/normal/2'] },
    ] },
  ],
};

const behind: Sheet = {
  id: 'behind-the-train', title: 'Behind the Train', folder: colour('Behind the Train'), icon: 'practice', hue: 'red',
  blurb: 'Old units, separate zones, and a way back that does not need a laptop.',
  flow: { title: 'Adding security to an old train', note: 'Start with a list, and not with a product.', steps: [['List', 'Which units are there?'], ['Sort', 'Can each one keep a key?'], ['Divide', 'Put safety behind a wall.'], ['Help', 'A gateway for the old ones.'], ['Record', 'Exceptions with an end date.'], ['Replace', 'When the unit is due anyway.']] },
  sections: [
    { title: 'Old and new units', icon: 'clock', hue: 'amber', lesson: 'Old and New', cards: [
      { title: 'Where the key lives', table: { head: ['Unit', 'Key', 'What to do'], rows: [['New', 'In a chip', 'Give it its own certificate.'], ['Middle', 'In a file', 'Its own certificate, but shorter.'], ['Old', 'Nowhere', 'A gateway speaks for it.']], see: [['Old and New/new/2'], ['Old and New/mid/2'], ['Old and New/old/2']] } },
      { title: 'An honest exception', rows: [['Reason', 'It has no place for a key'], ['Owner', 'A name, and not a team'], ['End date', 'When it will be replaced'], ['Until then', 'A gateway and a short cable']], see: ['Old and New/incident/3'] },
    ] },
    { title: 'The wall', icon: 'split', hue: 'green', lesson: 'The Safety Wall', cards: [
      { title: 'Two sides', table: { head: ['Security side', 'Safety side'], rows: [['Changes often', 'Changes rarely'], ['New weaknesses every month', 'Every change must be shown to be safe'], ['Can go back a version', 'Keeps working meanwhile']], see: [['The Safety Wall/normal/1'], ['The Safety Wall/normal/3'], ['The Safety Wall/incident/3']] } },
      { title: 'The crossing', points: ['One crossing, and a short list of **allowed** messages.', 'Everything else stops.', 'It helps against mistakes as well as attacks.'], see: ['The Safety Wall/incident/2'] },
    ] },
    { title: 'The way back', icon: 'undo', hue: 'red', lesson: 'A Real Lockout', cards: [
      { title: '9 August 2019', rows: [['Trains stranded', '29'], ['Needed a technician', '22'], ['Restart by the driver', 'About 10 minutes']], see: ['A Real Lockout/normal/3', 'A Real Lockout/incident/3'] },
      { title: 'Ask before each change', points: ['Who can bring it back, and from where?', 'What if this happens to **many** at once?', 'Did this version change the answer?'], see: ['A Real Lockout/incident/2'] },
    ] },
  ],
};

const lab: Sheet = {
  id: 'the-lab', title: 'The Lab', folder: colour('Lab: The Choices'), icon: 'sliders', hue: 'violet',
  blurb: 'What we ran on 23 December 2026, what it answered, and what it cannot tell you.',
  flow: { title: 'The run in six steps', note: 'Certificates lasted 5 minutes, so nobody had to wait for weeks.', steps: [['Enrol', 'One train, one certificate.'], ['Renew', 'In time. It works.'], ['Wait', 'The certificate ends.'], ['Strict', 'The late request is refused.'], ['Lenient', 'The same request is accepted.'], ['Steal', 'An older copy is renewed.']] },
  sections: [
    { title: 'What was recorded', icon: 'file', hue: 'violet', lesson: 'Strict Renewal', cards: [
      { title: 'Requests and answers', wide: true, table: { head: ['Who asked', 'For what', 'Answer'], rows: [['Train, in time', 'Renewal', '**201**'], ['Train, after the end', 'Renewal, strict', '**401** expired'], ['Train, after the end', 'Renewal, lenient', '**201**'], ['Thief, with an older copy', 'Renewal', '**201**'], ['Train, after its certificate was cancelled', 'Renewal', '**401** revoked'], ['Depot, a second time', 'Cancel the same certificate', '**400** already revoked']], see: [['Renewal'], ['Strict Renewal'], ['Lenient Renewal'], ['The Cost'], ['The Cost'], ['The Cost']] } },
    ] },
    { title: 'Strict or lenient', icon: 'split', hue: 'amber', lesson: 'Lenient Renewal', cards: [
      { title: 'What each one costs', table: { head: ['', 'Strict', 'Lenient'], rows: [['Honest train, late', 'Needs a visit', 'Renews itself'], ['Stolen copy, ended', 'Refused', 'Accepted'], ['Good for', 'Most days', 'One bad day, with limits']], see: [['Locked Out', 'Lenient Renewal'], ['The Cost'], []] } },
      { title: 'No limit', warn: 'Late renewal in step-ca is on or off. It has **no limit** for how late. If you need one, put your own check in front of it.', see: ['The Cost'], links: [STEP] },
    ] },
    { title: 'Choosing a life', icon: 'sum', hue: 'green', lesson: 'Sizing the Lifetime', cards: [
      { title: 'The rule', table: { head: ['Longest silence', 'Renew at 2/3', 'Renew at 1/2'], rows: [3, 7, 14, 30].map((d) => [`${d} days`, `${minimumLifetime(d, '2/3')} days`, `${minimumLifetime(d, '1/2')} days`]) }, see: ['Sizing the Lifetime'] },
      { title: 'What the lab leaves out', points: ['It was **one simulated train** on one computer.', 'Keys were in files, and not in chips.', 'Cancelling stops the renewal. A server that never asks may still accept the certificate until it ends.'], see: ['Your Own Fleet'] },
    ] },
  ],
};

const numbers: Sheet = {
  id: 'numbers-to-know', title: 'Numbers to know', icon: 'number', hue: 'blue', blurb: 'The few numbers in this course that are worth remembering, and where they come from.',
  flow: { title: 'From a gap to a life', note: 'An example with 14 days.', steps: [['Measure', 'The longest silence: 14 days.'], ['Renew', 'After two thirds.'], ['Left', 'One third must cover the gap.'], ['Multiply', '14 times 3.'], ['Result', `${minimumLifetime(14, '2/3')} days.`], ['Add', 'Some spare days.']] },
  sections: [
    { title: 'Certificates', icon: 'key', hue: 'violet', lesson: 'Sizing the Lifetime', cards: [
      { title: 'Two short sums', rows: [['Renew after 2/3', 'Life = 3 times the silence'], ['Renew after 1/2', 'Life = 2 times the silence']], see: ['Sizing the Lifetime'] },
      { title: 'step-ca, if you change nothing', rows: [['Certificate life', '24 hours'], ['Renewal', 'After about two thirds'], ['Late renewal', 'Off']], links: [STEP] },
    ] },
    { title: 'Incidents', icon: 'warn', hue: 'red', cards: [
      { title: 'Station Wi-Fi, September 2024', rows: [['Stations', '19'], ['Accounts used', '1, and it was genuine']], see: ['Station Wi-Fi/incident/1', 'Station Wi-Fi/incident/3'] },
      { title: 'Power dip, August 2019', rows: [['Frequency', 'Below 49 hertz'], ['Trains stranded', '29'], ['Waited for a technician', '22'], ['Trains cancelled', '371']], see: ['A Real Lockout/incident/1', 'A Real Lockout/incident/3'] },
    ] },
    { title: 'Answers from a server', icon: 'signal', hue: 'green', lesson: 'Strict Renewal', cards: [
      { title: 'Three codes from the lab', rows: [['201', 'Created. Here is your certificate.'], ['400', 'The request makes no sense, for example cancelling twice.'], ['401', 'I do not accept your proof.']], see: ['Strict Renewal', 'The Cost'] },
      { title: 'Trains and people', rows: [['Life of a train', '40 years or more'], ['Studies about awareness', '7 in 100']], see: ['Why Now/normal/4', 'The Research/people/2'] },
    ] },
  ],
};

const which: Sheet = {
  id: 'which-one', title: 'Which one do I pick?', icon: 'split', hue: 'green', blurb: 'Short answers to choices that come back again and again.',
  flow: { title: 'Before you choose', note: 'Six questions that fit most choices.', steps: [['Purpose', 'What must keep working?'], ['Failure', 'How does it fail?'], ['Many', 'What if all fail at once?'], ['Copy', 'What if it is stolen?'], ['Back', 'Who can undo it?'], ['Owner', 'Who looks after it?']] },
  sections: [
    { title: 'Certificates', icon: 'key', hue: 'violet', lesson: 'The Cost', cards: [
      { title: 'Short or long life?', table: { head: ['Pick', 'When'], rows: [['Shorter', 'The key can be copied, and the train is often in contact.'], ['Longer', 'The train can be silent for weeks.'], ['Never endless', 'An end date works when nobody noticed the theft.']], see: [['Old and New/mid/2'], ['Sizing the Lifetime'], ['The Certificate/incident/3']] } },
      { title: 'Strict or lenient renewal?', table: { head: ['Pick', 'When'], rows: [['Strict', 'Normal days. A few visits are possible.'], ['Lenient, by name and for hours', 'Many honest trains were locked out at once.'], ['Lenient for everyone, always', 'Never without a limit.']], see: [['Strict Renewal'], ['Lenient Renewal'], ['The Cost']] } },
      { title: 'Cancel or wait?', table: { head: ['Pick', 'When'], rows: [['Cancel all, and enrol again', 'Somebody else has the key.'], ['Wait for the end date', 'The unit was destroyed, and you saw it.']], see: [['The Cost'], ['The Certificate/incident/3']] } },
    ] },
    { title: 'Devices', icon: 'shield', hue: 'green', lesson: 'The Safety Wall', cards: [
      { title: 'Allowed list or forbidden list?', points: ['At a safety crossing, use a list of **allowed** messages.', 'A forbidden list only knows yesterday’s attack.'], see: ['The Safety Wall/incident/2'] },
      { title: 'Gateway or replacement?', table: { head: ['Pick', 'When'], rows: [['Gateway', 'The unit works well and stays for years.'], ['Replacement', 'It is due anyway, or people depend on it for safety.']], see: [['Old and New/old/2'], ['Old and New/new/2']] } },
      { title: 'Isolate or watch?', table: { head: ['Pick', 'When'], rows: [['Isolate one device', 'It is not needed for safety, and it talks to a stranger.'], ['Ask first', 'A driver may be using it now.']], see: [['On Board/incident/3'], ['The SOC/normal/3']] } },
    ] },
    { title: 'People', icon: 'talk', hue: 'amber', lesson: 'The SOC', cards: [
      { title: 'Now or in the morning?', points: ['**Now**, if someone is inside, or if waiting makes it larger.', '**In the morning**, if it is broken but stable, and somebody owns it.'], see: ['The SOC/normal/2'] },
      { title: 'Own team or partner?', points: ['A partner can watch at night.', 'Decisions about running trains stay with **people who know the trains**.'], see: ['The SOC/normal/3'] },
    ] },
  ],
};

const wrong: Sheet = {
  id: 'what-went-wrong', title: 'What went wrong?', icon: 'warn', hue: 'red', blurb: 'You see a sign. Here is what it may mean, and what to do first.',
  flow: { title: 'The first ten minutes', note: 'Slow is smooth here.', steps: [['Write', 'What did you see, and when?'], ['Ask', 'Is there a harmless reason?'], ['Compare', 'Same name somewhere else?'], ['Call', 'Operations, if a train is involved.'], ['Limit', 'The smallest useful step.'], ['Keep', 'Logs, before a restart.']] },
  sections: [
    { title: 'Certificates', icon: 'key', hue: 'violet', lesson: 'Locked Out', cards: [
      { title: 'Answers from the authority', wide: true, table: { head: ['You see', 'It means', 'First step'], rows: [['**expired**', 'The end date passed before the train renewed.', 'Visit, one-time token, new key.'], ['**revoked**', 'Somebody cancelled this certificate.', 'Ask why. Perhaps there is a thief.'], ['**already revoked**', 'It was cancelled before.', 'Look for other certificates with the same name.'], ['No answer', 'No signal, or the authority is down.', 'Compare the end date with the silence.']], see: [['Strict Renewal'], ['The Cost'], ['The Cost'], ['Losing Signal']] } },
    ] },
    { title: 'Trains and stations', icon: 'train', hue: 'blue', lesson: 'The SOC', cards: [
      { title: 'Signs', wide: true, table: { head: ['You see', 'It may mean', 'First step'], rows: [['One train in two places', 'Its key was copied.', 'Refuse the name, and call operations.'], ['A page changed everywhere', 'One account can change too much.', 'Block the account and put the approved page back.'], ['A device talks to a stranger', 'It was taken over.', 'Cut off that device alone.'], ['A picture stands still', 'A fault, or an old picture.', 'Tell the driver that it is not live.'], ['Many callers without tickets', 'A copied ticket site.', 'Report it to its host and warn people.']], see: [['The SOC/incident/2'], ['Station Wi-Fi/incident/2'], ['On Board/incident/3'], ['The Equipment/dco/2'], ['Buying a Ticket/fake/3']] } },
    ] },
    { title: 'Many at once', icon: 'siren', hue: 'red', lesson: 'A Real Lockout', cards: [
      { title: 'Twenty trains stop together', wide: true, table: { head: ['Look for', 'Because'], rows: [['The same software version', 'One change can hide until the first bad day.'], ['The same region', 'A network or power problem touches neighbours.'], ['The same end date', 'Certificates made together end together.']], see: [['A Real Lockout/incident/2'], ['A Real Lockout/normal/1'], ['The Certificate/normal/2']] } },
    ] },
  ],
};

const rules: Sheet = {
  id: 'standards-and-rules', title: 'Standards and rules in plain words', icon: 'file', hue: 'amber', blurb: 'What each one is about, for whom, and how far it had got in December 2026.',
  flow: { title: 'How to use a standard', note: 'It is a list of good questions.', steps: [['Scope', 'Is it about us?'], ['Parts', 'Which part fits?'], ['Compare', 'What do we do already?'], ['Gap', 'What is missing?'], ['Proof', 'How can we show it?'], ['Review', 'Has the text changed?']] },
  sections: [
    { title: 'Made for railways and industry', icon: 'train', hue: 'violet', lesson: 'The Safety Wall', cards: [
      { title: 'IEC 62443', points: ['A family of standards for industrial control systems.', 'Part 3-2: divide the system into **zones**, connect them with controlled **conduits**, and judge the risk of each.'], see: ['The Safety Wall/normal/2'], links: [['IEC 62443-3-2', 'https://webstore.iec.ch/en/publication/30727']] },
      { title: 'CLC/TS 50701', points: ['European guidance that applies these ideas to railways. The current edition is from 2023.', 'An international standard, **IEC 63452**, is being finished. We found no published edition when we checked in December 2026.'], links: [['CLC/TS 50701:2023', 'https://standards.iteh.ai/catalog/standards/clc/db257ea9-8ba0-4f4c-a791-df34a6030541/clc-ts-50701-2023']] },
      { title: 'NIST SP 800-82', points: ['A free guide to the security of systems that move real things.', 'A good first read if you know IT but not trains.'], links: [['NIST SP 800-82', 'https://csrc.nist.gov/pubs/sp/800/82/r3/final']] },
    ] },
    { title: 'Law', icon: 'shield', hue: 'amber', cards: [
      { title: 'NIS Regulations 2018 (UK)', points: ['For operators of essential services. Main line railways are included, and some large metros and trams.', 'A new bill, the **Cyber Security and Resilience Bill**, will change them. It was not yet law when we checked in December 2026.'], links: [['Who is included', 'https://www.legislation.gov.uk/uksi/2018/506/schedule/2']] },
      { title: 'Cyber Resilience Act (EU)', rows: [['For', 'Products with digital parts, sold in the EU'], ['Reporting duties', 'Since 11 September 2026'], ['Main duties', 'From 11 December 2027']], links: [['European Commission', 'https://digital-strategy.ec.europa.eu/en/policies/cyber-resilience-act']] },
      { title: 'Keep in mind', warn: 'This page helps you ask better questions. It is not legal advice, and laws change. Read the source before you decide.' },
    ] },
    { title: 'Keys and incidents', icon: 'key', hue: 'green', lesson: 'The SOC', cards: [
      { title: 'NIST SP 800-57', points: ['How to look after keys: make, use, store, replace and destroy them.'], see: ['The Certificate/normal/3'], links: [['NIST SP 800-57', 'https://csrc.nist.gov/pubs/sp/800/57/pt1/r5/final']] },
      { title: 'NIST SP 800-61', points: ['How to respond to incidents. Edition 3 is from April 2025.'], see: ['The SOC/normal/5'], links: [['NIST SP 800-61', 'https://csrc.nist.gov/pubs/sp/800/61/r3/final']] },
      { title: 'NCSC: Building a SOC', points: ['Free UK advice: how to organise the team, which logs to collect, and how to find and handle attacks.'], see: ['The SOC/normal/1'], links: [['NCSC', 'https://www.ncsc.gov.uk/collection/building-a-security-operations-centre']] },
    ] },
  ],
};

export const SHEETS: Sheet[] = [station, train, control, human, behind, lab, numbers, which, wrong, rules];
