import { cases } from '../../../../components/diagrams/realCase'

/** All told with one case: a cinema chain’s agent that sells and changes tickets. */
export const CASES = cases({
  wish: {
    who: 'A cinema chain’s agent changes tickets',
    story: '“Can we go to the 8 o’clock show instead?”',
    steps: [
      ['change_ticket(5519, "20:00")', 'So far, this is only text.'],
      ['Yes', 'There is a tool with this name.'],
      ['Yes', 'A ticket number and a time in the right form.'],
      ['Yes', 'It is this guest’s ticket, and the first show has not started yet.'],
      ['The ticket is changed', 'Row 7 again, seats 4 and 5.'],
    ],
  },
  shape: {
    who: 'The model orders tickets for a school class',
    story: '“We are 26 children and 2 teachers.”',
    steps: [
      ['{ "seats": "26 + 2" }', 'It is meant well.'],
      ['Shape: no', '“seats must be a whole number.” The model sends 28.'],
      ['Meaning: no', 'The number is fine, but screen 3 has only 24 free seats.'],
      ['“24 seats free. Screen 1 has 80.”', 'The model offers screen 1.'],
    ],
  },
  answers: {
    who: 'What the cinema’s agent may do',
    story: 'Three requests arrive within a minute.',
    steps: [
      ['Free seats, a voucher, a film', 'Look for seats, give away a voucher for €10, and delete a film from the programme.'],
      ['Three rules fit', 'They are written in one short table that the manager can read.'],
      ['Runs, asks, never', 'The seats are shown. For the voucher, the shift manager gets a message. Deleting is refused, and the model says so.'],
    ],
  },
  shrink: {
    who: 'The agent looks at last year’s ticket sales',
    story: '“Which film was best on rainy Sundays?”',
    steps: [
      ['190,000 rows', 'It would fill the window several times.'],
      ['Saved as sales-2026.csv', 'Nothing is lost.'],
      ['The columns and five rows', 'Enough to understand how the table is built.'],
      ['12 lines and a path', 'The model writes a short query for the file, and gets back a list of ten films.'],
    ],
  },
  twoErrors: {
    who: 'The agent asks for “tomorrow evening”',
    story: 'The cinema’s system wants a date and a time.',
    steps: [
      ['Two ways to say no', '“Error 400” or “Use a date and time, such as 2026-05-03 20:00”.'],
      ['Two ways to go on', 'After the first, it asks for “tomorrow night” and “tmrw 8pm”. After the second, it gets it right at once.'],
    ],
  },
  adds: {
    who: 'What happens around one seat request',
    story: 'The ticket system is twelve years old and was built for the machines in the foyer.',
    steps: [
      ['free_seats("Dune", "20:00")', 'Two values. The model knows no more than that.'],
      ['The login of the web shop', 'The code adds it. It does not appear in the conversation.'],
      ['At most five seconds', 'On Friday evenings the system is slow. After that, the guest is asked to wait a moment.'],
      ['The ticket system', 'It returns 14 KB with every seat, including the broken ones.'],
      ['“34 free, best: row 7, seats 4 to 9”', 'This one line is what the model reads.'],
    ],
  },
  host: {
    who: 'The assistant at the cinema’s till',
    story: 'It knows the programme, and can order more popcorn from the supplier.',
    steps: [
      ['The till’s own program', 'Every request passes through it, and it asks before anything is ordered.'],
      ['Two connections', 'One for each server. If the supplier is offline, the programme still works.'],
      ['The programme and the supplier', 'One runs on the till itself, and the other belongs to a different company.'],
    ],
  },
  offers: {
    who: 'The popcorn supplier’s server',
    story: 'It was built once, and 200 cinemas use it from their own apps.',
    steps: [
      ['The supplier runs it', 'The cinemas only need the address and a login.'],
      ['Order, price list, “weekly order”', 'The model may place an order. The app loads the price list. The template “weekly order” is chosen by a person on Mondays.'],
    ],
  },
  login: {
    who: 'A cinema connects to the supplier for the first time',
    story: 'It takes one minute, and only once.',
    steps: [
      ['“Which tools do you have?”', 'Without a login.'],
      ['“Please log in first”', 'With the address of the login page.'],
      ['The manager logs in', 'And ticks: “May place orders of up to €300.”'],
      ['A key for this app', 'It is valid for one hour and is renewed by itself.'],
      ['Every order carries it', 'The supplier knows which cinema is ordering. The model never sees the key.'],
    ],
  },
  copies: {
    who: 'The evening of the big premiere',
    story: 'At 6 pm, a thousand people buy tickets at the same time.',
    steps: [
      ['Two guests', 'One in Lyon and one in Lille.'],
      ['Who is free?', 'It does not matter which copy takes the request.'],
      ['Two copies, later six', 'Four are added at 5:55. When one crashes at 6:10, the others simply carry on.'],
    ],
  },
  desk: {
    who: 'The agent plans the film festival',
    story: '60 films, 5 screens, 4 days. The window would be full long before the plan is finished.',
    steps: [
      ['One agent, many steps', 'It works on this for two hours.'],
      ['Three files', '“notes.md” says which day is finished. “films.csv” has the lengths. In “memory.md” it says: “Screen 5 has no 3D.”'],
    ],
  },
})
