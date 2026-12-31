const STEPS = [
  {
    title: "Tell us about your trip",
    text: "Destination, number of days, budget, and what you enjoy.",
  },
  {
    title: "We find real places",
    text: "Google Places returns attractions and restaurants in that area.",
  },
  {
    title: "AI arranges your days",
    text: "Only those places, in a sensible order, on a map, with a budget estimate.",
  },
];

const COMPARISON = [
  { topic: "Places", chatbot: "Can invent places or include closed ones", us: "Every stop is a real Google place" },
  { topic: "Costs", chatbot: "Totals can be added up wrong", us: "All sums done by code, labelled as estimates" },
  { topic: "Planning", chatbot: "A wall of text", us: "A day-by-day plan with a map you can share" },
];

export default function HowItWorks() {
  return (
    <>
      <section className="how" id="how" aria-labelledby="how-heading">
        <h2 id="how-heading">How it works</h2>
        <ol>
          {STEPS.map(({ title, text }, index) => (
            <li key={title}>
              <span className="bead" aria-hidden="true">
                {index + 1}
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="why" aria-labelledby="why-heading">
        <div>
          <h2 id="why-heading">Why not just ask a chatbot?</h2>
          <p>
            Chatbots write lovely itineraries, but they can confidently include
            restaurants that closed years ago, or never existed. Here the AI
            only organises; the facts come from real data.
          </p>
        </div>
        <div className="glass">
          <table>
            <thead>
              <tr>
                <th scope="col">
                  <span className="sr-only">Topic</span>
                </th>
                <th scope="col">A general chatbot</th>
                <th scope="col">RIHLA</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON.map(({ topic, chatbot, us }) => (
                <tr key={topic}>
                  <th scope="row">{topic}</th>
                  <td>{chatbot}</td>
                  <td>{us}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
