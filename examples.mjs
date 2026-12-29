const noise=[
'Facilities: The West building opens at 7:00 AM for employees and visitors. Meeting rooms are assigned by floor and reserved using the internal booking calendar. Reception handles access badges.',
'Brand operations: Marketing assets use a navy and ivory palette, with approved vector marks in the media library. The editorial team reviews imagery for consistency and accessibility.',
'Warehouse: Packaging materials are counted every Friday. Each box size has a separate line item, and recyclable filler is kept in labeled containers at the packing station.',
'Team calendar: The operations group meets on Monday morning. The agenda is shared the previous afternoon. Attendees are encouraged to add agenda items before the meeting.',
'Equipment: Laptop inventory is kept in an internal spreadsheet. Devices are allocated according to available stock and returned to IT when a team member changes role.',
'Training: New starters attend an orientation session. The session covers workplace safety, basic procedures, and how to reach the internal support desk. Completion is recorded by the facilitator.',
'Studio: Camera equipment is stored in padded cases. Batteries are charged before shoots. Lenses and accessories are checked in and returned to their listed cabinet after use.',
'Events: A quarterly internal workshop is planned for staff. Presentation slides are collected in a shared folder before the event. Attendees may submit suggestions for future workshops.'
];
export const example={question:'What is the refund deadline for a damaged order?',protectedText:'Give only the documented policy. Cite exact evidence. Do not infer missing terms.',blocks:[
{id:'P01',text:'Refund policy: A damaged order must be reported within 48 hours of delivery. A photo of the packaging is required.'},
{id:'P02',text:'Refund policy: No refund is issued automatically. The support team reviews proof before approving a damaged order claim.'},
...noise.map((text,i)=>({id:'D'+String(i+1).padStart(2,'0'),text}))
],budget:280,pinned:[]};
