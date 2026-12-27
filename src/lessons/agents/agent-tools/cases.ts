import { cases } from '../../../components/diagrams/realCase'

export const CASES = cases({
  call: {
    who: 'A gardener asks about the weather',
    story: 'A landscaping company’s assistant plans the day. “Can we lay the turf at Lake Road on Thursday?”',
    names: { api: 'Weather API' },
    arrows: { 4: 'GET /forecast', 5: '200, 432 values' },
    steps: [
      ['The question and two tools', 'One for the weather, and one for the company’s calendar.', '{ "name": "get_forecast",\n  "description": "Rain and temperature for a place and a day.",\n  "input_schema": { "type": "object",\n    "properties": {\n      "place": { "type": "string" },\n      "day": { "type": "string", "format": "date" } },\n    "required": ["place", "day"] } }'],
      ['It wants the forecast', '“Thursday” has become a date, because today’s date is in the message.', '{ "type": "tool_use", "id": "toolu_7",\n  "name": "get_forecast",\n  "input": { "place": "Lake Road",\n             "day": "2026-05-14" } }'],
      ['Is this one of our sites?', 'Yes. The code replaces “Lake Road” with the coordinates from the customer list.'],
      ['The weather service is asked', 'With the company’s key, and with five seconds of patience.', 'GET /forecast?lat=53.6&lon=10.0&day=2026-05-14'],
      ['24 hours, 18 values each', 'Wind, clouds, UV index, dew point and more. Hardly any of it matters for turf.'],
      ['Three values are enough', 'The rest stays in the code.', '{ "type": "tool_result", "tool_use_id": "toolu_7",\n  "content": "Rain 14 mm from 11:00, dry before. 9 to 13 °C." }'],
      ['“Yes, if you finish by 11.”', '“After that, it rains until the evening. Friday is dry all day.” The gardener takes Friday.'],
    ],
  },
  pipeline: {
    who: 'A lending library’s assistant extends a loan',
    story: '“Can I keep the drill for another week?” There are four requests from the model, and three of them are wrong in some way.',
    steps: [
      ['extend_loan(item 88, 7 days)', 'The tool exists, the input fits, and the loan belongs to this member. “Extended until 21 May.”'],
      ['renew_item', 'There is no such tool. “Available: find_loan, extend_loan, reserve.” The next request is right.'],
      ['days: "one week"', '“days must be a whole number from 1 to 14.” The model sends 7.'],
      ['days: 14, but someone is waiting', '“Refused: item 88 is reserved from 16 May. At most 2 days are possible.” The model offers the member two days instead of trying again.'],
    ],
  },
  direct: {
    who: 'A gym looks for members who have stopped coming',
    story: '“Who has not been here since March?” There are 40 trainers with about 50 members each.',
    names: { tool: 'get_visits\n40 trainers' },
    arrows: { a: '40 requests' },
    steps: [
      ['2,000 members in the window', 'The model asks 40 times, reads 2,000 lines, and compares dates in its head. It finds 118 members. The right number is 126.'],
    ],
  },
  program: {
    who: 'The same question, answered with a script',
    story: '“Who has not been here since March?”',
    names: { tool: 'get_visits\n40 trainers' },
    arrows: { b: '126 names' },
    steps: [
      ['12 lines of code', 'The script asks 40 times and compares the dates exactly. The model reads one line: “126 members, list in inactive.csv”.', 'for trainer in trainers:\n    for m in get_visits(trainer):\n        if m.last_visit < "2026-04-01":\n            inactive.append(m)'],
      ['In a locked room', 'The script can call get_visits and nothing else. It has no network, so the list of members cannot leave.'],
    ],
  },
  designer: {
    who: 'A car park repairs its tool',
    story: 'The tool was called “update” and was meant to extend a parking ticket. In the first week it went wrong in four ways.',
    steps: [
      ['“update” becomes “extend_ticket”', 'The model had also used it to change number plates.'],
      ['“Only for tickets that are still valid”', 'It had tried to extend tickets that had ended the day before.'],
      ['“time” becomes “extra_minutes”', 'Someone wanted two hours more. The model sent 2, and the ticket ended after two minutes.'],
      ['An example for the number plate', '“HH-AB 123, with the hyphen”. Before, one in five searches found nothing.'],
      ['The next week', 'Wrong calls fell from 11% to 1%. Neither the model nor the prompt had changed.'],
    ],
  },
  errors: {
    who: 'What a restaurant’s booking tool replies',
    story: '“A table for 14 on Sunday at 7.” The first version answered every mistake with “Error 400”.',
    steps: [
      ['“Error 400”', 'The model sends the same request again, and once more. Then it tells the guest that the system is broken.'],
      ['“party_size: at most 10 per table”', 'Now it understands and asks for two tables, for 10 and for 4.'],
      ['“Closed on Sundays. Next open day: Tuesday 12 May”', 'It offers Tuesday. This is not a technical error at all, but it helps in the same way.'],
      ['Each message says what to do next', 'The number of repeated calls falls from 3.1 to 1.2 for each booking.'],
    ],
  },
  parallel: {
    who: 'A travel agent gathers three offers',
    story: 'Flight, hotel and rental car for a weekend in Lisbon.',
    steps: [
      ['One after the other', 'The model thinks, asks for the flight, waits, thinks again, asks for the hotel, and so on. 19 seconds.'],
      ['All at once', 'Three requests in one reply. The code sends them at the same time and waits only for the slowest.'],
      ['8 seconds', 'The model also reads the conversation twice instead of four times, which makes it cheaper.'],
      ['When it does not work', 'The transfer from the airport needs the arrival time. So this request has to come after the flight.'],
    ],
  },
  budget: {
    who: 'A company connects everything at once',
    story: 'Calendar, email, chat, tickets, accounting: 180 tools in all. The question is: “When is my next meeting?”',
    steps: [
      ['171,000 tokens', 'That is how long the descriptions are, before anybody has asked anything.'],
      ['And the wrong tool', 'There are four called “search”. The model takes the one for tickets.'],
      ['Only a search tool', 'The model looks for “calendar”, and five descriptions are loaded: 5,250 tokens with the search.'],
      ['The three used every day', 'They are always loaded. For the other 177, one extra step is fine.'],
    ],
  },
})
