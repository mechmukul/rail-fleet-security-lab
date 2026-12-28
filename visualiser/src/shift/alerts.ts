// The alerts of one shift. Several alerts have two possible explanations, so the same words can mean different things.
export type Choice = 'close' | 'plan' | 'act';
export type Source = 'ticket' | 'gate' | 'wifi' | 'train' | 'camera' | 'office';
interface Case { fact: string; right: Choice; why: string }
export interface Alert { id: string; from: Source; text: string; cases: Case[] }
export interface Dealt extends Case { id: string; from: Source; text: string; story: boolean }

export const MINUTES = 90;
export const COST = { look: 4, close: 1, plan: 2, act: 8 } as const;

export const SINGLES: Alert[] = [
  { id: 'copy', from: 'gate', text: 'Gate 7 refused a ticket that was used ten minutes ago.', cases: [
    { fact: 'It is one ticket. The passenger went back for a bag, and staff helped.', right: 'close', why: 'The gate did its job, and a person explained it.' },
    { fact: 'It is the 30th copy of the same ticket today, at four stations.', right: 'act', why: 'One copy is a mistake. Thirty copies are for sale somewhere.' }] },
  { id: 'signin', from: 'office', text: 'A staff account failed to sign in six times.', cases: [
    { fact: 'The owner called the help desk. They changed the password this morning.', right: 'close', why: 'The owner confirmed it, so there is nothing left to do.' },
    { fact: 'After the sixth try it signed in, from a country where nobody works.', right: 'act', why: 'Somebody guessed it. Close the account now and call the owner.' }] },
  { id: 'counter', from: 'train', text: 'A passenger counter says that 900 people are in one coach.', cases: [
    { fact: 'The counter restarted a minute before. The other coaches are normal.', right: 'plan', why: 'A broken counter is work for the depot, not an emergency.' }] },
  { id: 'end', from: 'office', text: 'The certificate of the public timetable site ends soon.', cases: [
    { fact: 'It ends in 12 days, and automatic renewal is switched off.', right: 'plan', why: 'There is time, but somebody has to own it. Without a name it will end on a Sunday.' },
    { fact: 'It ends in 40 minutes, and renewal has failed twice.', right: 'act', why: 'In 40 minutes every passenger sees a warning.' }] },
  { id: 'scan', from: 'wifi', text: 'Someone is testing many addresses on the station network.', cases: [
    { fact: 'It is the planned security test. The dates and the address match the approval.', right: 'close', why: 'Always compare with the approval. An attacker can also say that it is a test.' },
    { fact: 'No test is planned. It comes from a socket behind a shop counter.', right: 'act', why: 'Somebody plugged in a device. Close the socket and send a person to look.' }] },
  { id: 'dark', from: 'camera', text: 'A platform camera shows a black picture.', cases: [
    { fact: 'A cleaner covered it. The picture is back.', right: 'close', why: 'It is explained and it is over.' },
    { fact: 'Its cable is damaged. The next camera covers most of the area.', right: 'plan', why: 'It needs a repair, and there is still a view of the platform.' }] },
  { id: 'fake', from: 'ticket', text: 'A passenger reports a ticket site with a strange address.', cases: [
    { fact: 'It is the site of a real partner. It is on the contract list.', right: 'close', why: 'Thank the passenger. A false alarm like this is a good sign.' },
    { fact: 'It copies our pages, and four people have paid there today.', right: 'act', why: 'People lose money each hour. Report it to its host and tell the bank.' }] },
  { id: 'silent', from: 'train', text: 'Train 11 has been silent for two hours.', cases: [
    { fact: 'It is parked in a depot with no signal, as it is every night. It has 25 days left.', right: 'close', why: 'It is normal for this train, and there is plenty of time.' },
    { fact: 'It is in a long repair. Its certificate has 4 days left, and the repair takes 6.', right: 'plan', why: 'Today nothing is wrong. In 4 days it is locked out, so arrange a renewal before that.' }] },
];
export interface Story { id: string; title: string; end: string; alerts: Alert[] }
const one = (id: string, from: Source, text: string, fact: string, right: Choice, why: string): Alert => ({ id, from, text, cases: [{ fact, right, why }] });
export const STORIES: Story[] = [
  { id: 'train-02', title: 'Somebody is using the identity of Train 02', end: 'A lost unit, an old address and a train in two places. Alone, each has a harmless explanation. Together they say that the key of Train 02 was copied.', alerts: [
    one('unit', 'office', 'The depot cannot find an old radio unit after a repair.', 'It came from Train 02. Nobody removed its key first.', 'act', 'The key in it can speak for Train 02 until somebody ends that identity.'),
    one('renew', 'train', 'Train 02 renewed its certificate twice in one hour.', 'The second request came from an address that the fleet does not use.', 'act', 'A train renews once and then waits. Two requests mean two senders.'),
    one('where', 'train', 'Train 02 reports from two places at once.', 'Staff at New Street can see it on the platform. The other sender is somewhere else.', 'act', 'A train cannot be in two places. One of the two is a copy.')] },
  { id: 'supplier', title: 'Somebody is using the supplier’s account', end: 'An email, a sign-in at night and a changed page. The supplier’s password was taken, and somebody tried it at one station before the others.', alerts: [
    one('mail', 'office', 'The Wi-Fi supplier says that a colleague clicked a strange link.', 'The colleague typed a password into the page behind that link.', 'act', 'That password must be treated as stolen now, and not after the investigation.'),
    one('night', 'office', 'The Wi-Fi supplier’s account signed in at 03:10.', 'The supplier does not work at night, and no change was planned.', 'act', 'The password was right. The time and the missing plan are wrong.'),
    one('page', 'wifi', 'The welcome page changed at one station.', 'The change came from the supplier’s account. The other 18 stations still show the approved page.', 'act', 'One station may be the test. Block the account before the other 18.')] },
];

/** Deal one shift: three alerts from one story among six others, in a mixed order. */
export function deal(random: () => number): { story: Story; alerts: Dealt[] } {
  const any = (n: number): number => Math.floor(random() * n);
  const shuffled = <T>(list: readonly T[]): T[] => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = any(i + 1); [a[i], a[j]] = [a[j]!, a[i]!]; } return a; };
  let serious = 0;
  // At most two of the single alerts are serious, so a careful analyst can finish in time.
  const make = (story: boolean) => (x: Alert): Dealt => {
    let c = x.cases[any(x.cases.length)]!;
    if (!story && c.right === 'act' && ++serious > 2) c = x.cases.find((y) => y.right !== 'act')!;
    return { id: x.id, from: x.from, text: x.text, story, ...c };
  };
  const story = STORIES[any(STORIES.length)]!;
  return { story, alerts: shuffled([...shuffled(SINGLES).slice(0, 6).map(make(false)), ...story.alerts.map(make(true))]) };
}
/** Minutes used when every alert is looked at and answered correctly. */
export const careful = (alerts: Dealt[]): number => alerts.reduce((n, x) => n + COST.look + COST[x.right], 0);
