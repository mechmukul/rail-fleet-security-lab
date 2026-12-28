// Every way through a stop, cut into short steps. Each step plays its own part of the picture:
// [second it ends, title, what happens, why it matters].
export type Step = [until: number, title: string, what: string, why: string];

/** Studies that are not about people get the same two steps. */
const study = (topic: string, share: string, why: string): Step[] => [
  [2.1, 'One hundred dots', 'The review looked at 114 studies of railway cyber security. Each dot stands for 1 in 100 of them.', 'A review shows where a whole field has been looking, and where it has not.'],
  [7, topic, `${share} of the studies were about this.`, why],
];
const kit = (wrong: string, does: string, helps: string, why: string): Step[] => [
  [2.5, 'What it does', does, wrong],
  [7, 'What would help', helps, why],
];

export const JOURNEY_STEPS: Record<string, Step[]> = {
  'ticket/online': [
    [2.4, 'You choose and pay', 'You pick your journey in the app and press Pay. The app already knows your phone.', 'The app is the only part you see. Everything you need to trust is behind it.'],
    [3.9, 'The payment goes out', 'Your payment travels to the ticket service, and the service asks the bank. Your phone waits.', 'Two companies must trust each other’s messages in a few seconds. Each message is a place to check.'],
    [8, 'The ticket comes back', 'A ticket with a code arrives. The code carries the facts that the gate will ask about later.', 'From now on the code is what counts. Whoever has a copy of it has your ticket.'],
  ],
  'ticket/office': [
    [2.3, 'You ask a person', 'You walk to the counter. The person behind it has signed in to the ticket system.', 'The sign-in ties each sale to one member of staff. That record matters when something goes wrong.'],
    [4, 'You pay', 'You pay at the counter, and the same payment system approves it.', 'It feels like a different route, but it uses the same system as the app.'],
    [8, 'A paper ticket is printed', 'The till says issued, and you get a paper ticket.', 'Two ways to buy do not help if both depend on one computer. Look for the shared part.'],
  ],
  'ticket/fake': [
    [2.4, 'A site that looks right', 'The page looks like a ticket site and offers a large discount. Look at the address above the phone.', 'Anyone can copy the look of a site. Nobody can copy its real address.'],
    [3.9, 'Your card details leave', 'You press Pay. Your card details go to a thief, and not to a ticket service.', 'The railway sees none of this. No alarm rings, because nothing of theirs was touched.'],
    [8, 'No ticket arrives', 'The phone shows no ticket. You will call the real company, and so will the others who paid.', 'Customer reports are often the first sign of this attack. The SOC needs a way to hear them.'],
  ],
  'ticket/down': [
    [1.9, 'The system stops answering', 'The till asks the ticket system and gets no reply. The app has the same problem.', 'At this moment a fault and an attack look exactly the same.'],
    [5, 'A queue forms', 'More people arrive, and nobody can buy a ticket.', 'The harm is already real, whatever the cause is. Passengers need to travel now.'],
    [8, 'Staff use the manual way', 'Staff change to a process that needs no computer, and people move again.', 'A manual way only works if people have practised it. An incident is a bad time to read it for the first time.'],
  ],
  'wifi/normal': [
    [2.3, 'Your phone finds the network', 'The station Wi-Fi announces its name, and your phone joins.', 'A name is only a name. Anyone nearby can announce the same one.'],
    [8, 'A welcome page opens', 'The page asks you to accept the terms. A supplier runs it for the station.', 'Passengers see the railway’s name on it. When a supplier has a problem, the railway has it too.'],
  ],
  'wifi/incident': [
    [1.1, 'A genuine account signs in', 'An administrator account opens the system that controls the welcome page. The password is correct.', 'The lock did its job. It cannot know what the person means to do.'],
    [2.7, 'The page is changed', 'The account sends a new page to the network. No second person has to agree.', 'One account that can change everything at once is a risk, even when the owner is honest.'],
    [8, 'Every phone shows it', 'The new page replaces the old one at 19 stations.', 'The signs were there: no approved change, and many stations in the same minute.'],
  ],
  'gate/normal': [
    [1.9, 'You hold up your ticket', 'You walk to the gate and show the code.', 'The gate does not know you. It can only judge the ticket.'],
    [3.3, 'The gate asks three questions', 'Did someone we trust issue it? Is it in date? Has it been used?', 'Each question stops a different trick: a forged ticket, an old ticket and a copied ticket.'],
    [8, 'The gate opens', 'All three answers are good, so the gate opens and remembers this ticket.', 'Remembering is part of the check. Without it, the next copy would work too.'],
  ],
  'gate/incident': [
    [3.7, 'You go through first', 'Your ticket is genuine, and the gate accepts it.', 'The gate writes down that this ticket has been used.'],
    [5.7, 'A copy arrives', 'Someone else shows a photo of your ticket. Every line of the code is the same.', 'The first two answers are still yes. A perfect copy passes every check on its content.'],
    [8, 'The third question fails', 'The gate has seen this ticket before, and it stays shut.', 'If you had been second, the gate would have refused you. It can see a copy, but not who the honest person is.'],
  ],
  'identity/normal': [
    [2.8, 'A claim arrives', 'A message says: I am Train 02. The control room does not believe it yet.', 'A claim costs nothing. The next step asks for something that only the real train can do.'],
    [5, 'The control room asks', 'It sends a number that it has never used before, and asks the sender to sign it.', 'The number is new each time, so an answer recorded yesterday is useless today.'],
    [9.5, 'The train signs', 'The train signs the number with its private key. The control room checks the result with the public half.', 'The key never leaves the train. Someone who listens learns nothing they can use.'],
  ],
  'identity/incident': [
    [2.8, 'The same claim', 'A laptop sends the same words. On the wire they look exactly like the train’s.', 'Names, addresses and serial numbers can all be copied. None of them is proof.'],
    [5, 'The same question', 'The control room asks for a signature on a new number, as it does with everyone.', 'It does not need to be suspicious. The same rule applies to everybody.'],
    [9.5, 'No key, no answer', 'The laptop can repeat the number but cannot sign it. The control room refuses.', 'The refusal is also a clue. Someone knew the name to use and where to try it.'],
  ],
  'passport/normal': [
    [1.9, 'The authority writes a name', 'The certificate authority starts a new certificate with the name Train 02.', 'One office decides which names are real. Everyone else only needs to trust that office.'],
    [3.9, 'Key, end date and seal', 'It adds the public key, an end date and its seal. The seal breaks if anyone changes a letter.', 'The certificate can now be checked without calling the office, even when the network is slow.'],
    [10, 'The train receives it', 'The certificate goes to Train 02, which keeps its private key to itself.', 'The train will ask for the next one long before this one ends. Nobody has to visit.'],
  ],
  'passport/incident': [
    [2, 'A copy is made', 'A thief takes the certificate and its private key from an old unit. The real train still has its own.', 'Nothing is missing, so nobody notices. Stolen data does not leave an empty place.'],
    [6, 'The copy works', 'Day after day, the back office accepts the thief as Train 02.', 'The certificate is genuine, and every check is correct. Only being in two places looks odd.'],
    [10, 'The end date passes', 'The certificate ends, and the copy is refused.', 'The end date works even if nobody saw the theft. But a thief who can renew gets a new date, so the renewal rule matters just as much.'],
  ],
  'doors/normal': [
    [2.5, 'Where am I?', 'The train works out which platform it is at.', 'The right answer depends on the right place. A wrong position would give the wrong doors.'],
    [4, 'Which doors are safe?', 'It looks up the platform length and opens doors 1 to 3. Door 4 has no platform, so it stays shut.', 'The list of platform lengths is only data, but it decides whether somebody can fall.'],
    [8.5, 'People leave', 'Passengers step out at the doors that are at the platform. The driver checks the cameras before leaving.', 'A person and a system check different things. Neither replaces the other.'],
  ],
  'doors/incident': [
    [2.2, 'A new list is offered', 'Someone sends a new platform list to the train. It would open all four doors.', 'Data can be as dangerous as a program. An attacker does not have to break the doors.'],
    [4.7, 'The seal is wrong', 'The train checks who sealed the list. It was not the railway, so the train refuses it.', 'The check happens before the list is used. Afterwards would be too late.'],
    [8.5, 'The old list still works', 'The train keeps its last good list and opens doors 1 to 3 as before.', 'Refusing is only safe when there is something good to fall back on.'],
  ],
  'onboard/normal': [
    [1.9, 'Cameras record', 'Small cameras watch the inside of the train and store what they see.', 'Each camera is a computer. It has software, a network address and an age.'],
    [4.2, 'A counter adds you', 'You sit down, and the total changes from 85 to 86.', 'Planners will act on this number, so it should be right and hard to change.'],
    [9, 'The train reports', 'The train sends its health to the fleet screen on the ground.', 'If you know the normal addresses, a new one is easy to see. That list is worth writing.'],
  ],
  'onboard/incident': [
    [1.7, 'Everything looks normal', 'All three cameras show a good picture.', 'A camera can do its job and something else at the same time.'],
    [5.1, 'One camera talks to a stranger', 'Camera 3 begins to send data to an address that is not on its list.', 'The picture did not show it. The network did.'],
    [9, 'Only that camera is cut off', 'The SOC isolates camera 3. The train, the doors and the other cameras carry on.', 'A small answer is only possible when the network was divided before the incident.'],
  ],
  'tunnel/normal': [
    [1.6, 'Renewal is due', 'Train 02 has 5 days left on its certificate and is about to renew. Then it reaches the tunnel.', 'This is the worst moment to lose signal, because the spare time is at its smallest.'],
    [3.1, 'No signal for 3 days', 'The train cannot reach the certificate authority. The days keep counting down.', 'A certificate does not wait. It ages in the dark as fast as in the light.'],
    [9, 'Back in time', 'With 2 days left the train renews itself, and the barrier opens.', 'The gap was shorter than the time that was left. That one comparison decides everything.'],
  ],
  'tunnel/incident': [
    [1.6, 'The same start', 'Train 02 has 5 days left and loses its signal.', 'On the first day this looks exactly like the short gap. Nobody can tell the difference yet.'],
    [5.6, 'No signal for 8 days', 'After 5 days the certificate ends. The train does not notice, because it is still running.', 'The SOC could have warned on day one: silent, with 5 days left.'],
    [9, 'Healthy, and refused', 'The train returns and asks to connect. Its certificate has ended, so the answer is no.', 'The rule is right and the result is wrong. The lab at the end of the course is about this moment.'],
  ],
  'soc/normal': [
    [1.9, 'Notice', 'Signals arrive from gates, trains, Wi-Fi and tickets. Someone or something sees that one is unusual.', 'You cannot answer what you do not see. Choosing which logs to collect comes first.'],
    [3.4, 'Check', 'An analyst asks whether it is real, and what it could affect.', 'Most alerts are harmless. This step keeps the team from running after all of them.'],
    [4.9, 'Contain', 'The team stops it from spreading, and asks operations before touching anything a train needs.', 'On a railway the quickest answer can be the wrong one. Safety comes first.'],
    [6.4, 'Recover', 'The service comes back, and somebody checks that it really works.', 'Closing the hole and restoring the service are two different jobs.'],
    [9, 'Learn', 'The team repairs the cause and shares what it learned. The line goes back to the start.', 'Without this step the same alert returns next month.'],
  ],
  'soc/incident': [
    [4.8, 'Three alerts at once', 'A copied ticket, a quiet train, and an unknown sender who claims to be Train 02. You are alone.', 'None is marked urgent. The label on an alert is a guess made by a machine.'],
    [9, 'Two belong together', 'The quiet train and the unknown sender share a name: Train 02. A line joins them.', 'One fact is a detail. Two facts about the same train are a story, and that is what a person can see.'],
  ],
  'research/people': [
    [2.1, 'One hundred dots', 'The review looked at 114 studies of railway cyber security. Each dot stands for 1 in 100 of them.', 'A review shows where a whole field has been looking, and where it has not.'],
    [3.3, 'Seven light up', 'Only 7% of the studies were about awareness and training.', 'Technical protection still depends on people who notice, report and decide.'],
    [7, 'They turn into people', 'Behind each of these dots stand drivers, station staff, engineers and analysts.', 'This course tries to add a little to that small group.'],
  ],
  'research/control': study('Control systems', '51.8%', 'It is the largest group. These systems move trains, so the interest makes sense.'),
  'research/network': study('Networks', '14%', 'Networks connect every part of your journey. Twice as many studies looked here as at people.'),
  'research/data': study('Data protection', '12.3%', 'Tickets, payments and camera pictures are all data about passengers.'),
  'research/other': study('Other approaches', '14.9%', 'Everything that fits no other group. It is twice as large as awareness and training.'),
  'twin/normal': [
    [1.3, 'A small copy of the railway', 'Two trains, a control room and a certificate authority appear, joined by lines.', 'You cannot test an attack on a train with passengers. You can test it on a model.'],
    [6, 'Three questions', 'The model is built to answer these questions, and no others.', 'A good model starts with a question. A model of everything usually answers nothing.'],
  ],
  'why/normal': [
    [3, 'October 2025: an order', 'A train builder orders more equipment for an existing fleet. Petards says it meets the latest international cyber security regulations.', 'Security appears in the text of an order. That makes it part of the product.'],
    [4.8, 'September 2026: a pledge', 'Petards signs the UK Cyber Resilience Pledge, and says it is aligning product development with IEC 62443.', 'A public promise gives customers something to ask about.'],
    [6.6, 'October 2026: a project', 'It announces a partnership with the University of Huddersfield on automated certificates and secure updates over the air.', 'These are the two subjects that the lab in this course is about.'],
    [9, 'November 2026: old parts', 'It explains how it keeps equipment going when trains last 40 years or more.', 'New protection must fit old equipment. The next lesson shows how that can look.'],
  ],
  'ages/old': [
    [3.3, 'The train outlives its parts', 'The long bar is the train. The short bars are its electronics, replaced several times along the way.', 'Nobody can buy the whole fleet again when security changes. Old and new will run together.'],
    [8.5, 'A gateway speaks for it', 'The older unit has nowhere safe to keep a key. A small gateway in front of it holds the key and does the talking.', 'The gap is smaller, but not closed: behind the gateway, the unit still trusts everyone. So write it down and plan the replacement.'],
  ],
  'ages/mid': [
    [3.3, 'The train outlives its parts', 'This unit is from the middle of the train’s life. It was made with connections in mind, but not with today’s attackers.', 'Most real fleets have many units like this one.'],
    [8.5, 'A key in a file', 'It has its own certificate and renews it. But its key is an ordinary file that can be copied.', 'If a key can be copied, limit how long a copy is useful. Short certificates do that.'],
  ],
  'ages/new': [
    [3.3, 'The train outlives its parts', 'This is the newest unit. It will be old one day too.', 'What you order today is what someone has to protect in twenty years.'],
    [8.5, 'A key locked in a chip', 'The chip makes the key itself and never lets it out. The unit also checks every update before it installs it.', 'A thief would have to take the whole unit. Copying the key is no longer enough.'],
  ],
  'ages/incident': [
    [1.5, 'One rule for all', 'A new rule says: every unit needs its own certificate by Friday.', 'The rule sounds fair, and it was written without asking what the units can do.'],
    [3.5, 'Two units pass', 'The newest and the middle unit meet the rule.', 'Two out of three looks like good progress on a slide.'],
    [8.5, 'One cannot', 'The older unit has nowhere to keep a key. More work or more time will not change that.', 'An exception with a reason, an owner and an end date is honest. A silent one is a hidden risk.'],
  ],
  'equipment/dco': kit('If the picture freezes or comes from another train, the driver may decide on something false.', 'Cameras outside the train show the driver the platform edge, on a screen in the cab.', 'Prove which camera sent the picture, and show clearly when it is not live.', 'A driver can handle a missing picture. A wrong picture that looks right is worse.'),
  'equipment/asdo': kit('If someone sends a false platform list, the wrong doors can open.', 'It compares the length of the train with the platform and releases only the doors that are safe.', 'Check who signed the list before using it, and keep the last good one.', 'This is the same idea as at the Doors stop: check first, then use.'),
  'equipment/pteye': kit('If the camera is altered, it can miss an incident without anybody knowing.', 'A camera watches for someone caught in a closing door.', 'Give it its own identity, and check its software every time it starts.', 'A newer device can have this from the first day. Adding it later is much harder.'),
  'equipment/cctv': kit('One camera among many can be taken over and used to reach others.', 'Cameras record inside and outside the train.', 'Keep devices apart, so that one can be cut off alone.', 'There are many cameras and they stay for years. Plan for one of them to fail you.'),
  'equipment/count': kit('False numbers would lead planners to send trains to the wrong place.', 'It counts how many people are on board.', 'Compare the count with ticket sales, and question sudden jumps.', 'Not every protection is a lock. A second source of the same fact also works.'),
  'equipment/eyebos': kit('A stolen password would open the view of a whole fleet, and not of one train.', 'A web portal shows the fleet on a map, with camera views, logs and user roles.', 'Add a second sign-in step, limit what each role can do, and read the record of actions.', 'The more a screen can show, the more a stolen password is worth.'),
  'wall/normal': [
    [2.6, 'Security changes', 'A new certificate and an update arrive on the security side. The doors keep working.', 'Security has to change often, because new weaknesses keep appearing.'],
    [6.4, 'One message goes out', 'The door status leaves through the only crossing. Someone agreed to this message before.', 'One crossing is easy to watch. Ten small ones are not.'],
    [9, 'Nothing comes back in', 'Door control does not change, and nothing on the security side can give it orders.', 'Every change on the safety side must be shown to be safe. The wall keeps those changes rare.'],
  ],
  'wall/incident': [
    [1.8, 'A faulty update', 'An update on the security side begins to misbehave. Nobody attacked anything.', 'Mistakes happen more often than attacks. The same wall helps with both.'],
    [4.9, 'The crossing refuses', 'The update sends a message to the doors. It is not on the agreed list, so the crossing stops it.', 'The crossing knows what is allowed. It does not have to recognise what is bad.'],
    [9, 'The last version returns', 'The security side goes back to the previous version. The doors worked the whole time.', 'A way back and a wall together turn a bad day into a small note.'],
  ],
  'lockout/normal': [
    [2.4, 'The power dips', 'The supply falls below 49 hertz for a moment.', 'The cause was far away from the railway. Your system also depends on things you do not run.'],
    [4.1, 'The train protects itself', 'The train notices the dip and shuts down, so that nothing is damaged.', 'Stopping was the right reaction. What matters now is the way back.'],
    [9.5, 'The driver restarts it', 'On the older software the driver can restart the train. It takes about 10 minutes.', 'The person who is there can solve it. This is what good recovery looks like.'],
  ],
  'lockout/incident': [
    [2.4, 'The same dip', 'The supply falls below 49 hertz for a moment.', 'Same power, same train, same protection. Only the software version is different.'],
    [6, 'The driver cannot restart it', 'The newer version no longer allows the driver to restart. Only a technician can.', 'Somebody made a change, and its effect stayed hidden until the first bad day.'],
    [9.5, 'Waiting for a laptop', 'A technician travels to the train. Of the 29 stranded trains, 22 had to wait like this.', 'One visit is easy. Twenty-two at the same moment are not. Remember this in the lab.'],
  ],
};
