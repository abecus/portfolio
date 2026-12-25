import React from "react";
import { useFetchFromFirebase } from "../data";
import PythagorasTree from "./PythagorasTree";

const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function get_date_to_show(start_date_string, end_date_string) {
  if (start_date_string === end_date_string) {
    // special case for one month jobs
    return start_date_string;
  } else {
    return start_date_string + " – " + end_date_string;
  }
}

// Job descriptions store newlines as literal "\n" and bullets as "* • ".
// Split into paragraphs and bullet lists instead of dumping the raw text.
function jobBlocks(desc) {
  const lines = desc.replaceAll("\\n", "\n").split("\n");
  const blocks = [];
  for (const line of lines) {
    const t = line.trim();
    if (!t) continue;
    if (t.startsWith("* ") || t.startsWith("•")) {
      const item = t.replace(/^\*\s*/, "").replace(/^•\s*/, "");
      const last = blocks[blocks.length - 1];
      if (last && last.type === "ul") last.items.push(item);
      else blocks.push({ type: "ul", items: [item] });
    } else {
      const last = blocks[blocks.length - 1];
      if (last && last.type === "p") last.items[0] += " " + t;
      else blocks.push({ type: "p", items: [t] });
    }
  }
  return blocks;
}

// Company logos, keyed by the company name normalized
// (lowercased, non-alphanumeric characters removed).
const companyLogos = {
  bookingcom: "booking.svg",
  booking: "booking.svg",
  meta: "meta.svg",
  facebook: "meta.svg",
  expediagroup: "expedia.svg",
  expedia: "expedia.svg",
  league11: "league11.svg",
  careerlauncher: "careerlauncher.svg",
};

function logoFor(company) {
  const key = company.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (companyLogos[key]) return companyLogos[key];
  if (key.includes("booking")) return companyLogos.booking;
  if (key.includes("expedia")) return companyLogos.expedia;
  if (key.includes("meta") || key.includes("facebook")) return companyLogos.meta;
  if (key.includes("league11")) return companyLogos.league11;
  if (key.includes("careerlauncher")) return companyLogos.careerlauncher;
  return null;
}

function get_month_and_year(date_object) {
  const year = date_object.getFullYear();
  const month = months[date_object.getMonth()];
  const time = month + " " + year;
  return time;
}

export default function About() {
  const { data: jobs, loading } = useFetchFromFirebase("jobs", ["id", "desc"]);
  return (
    <section className="work" id="work">
      <div className="work__bio-image">
        <h1 className="text-secondary">Work experience</h1>
      </div>

      <div className="work__fractal">
        <PythagorasTree />
      </div>

      <div className="timeline">
        {loading
          ? "Loading..."
          : jobs.map((job, index) => {
              let start_date_raw = new Date(
                parseInt(job.start_date.seconds) * 1000
              );
              let end_date_raw = new Date(
                parseInt(job.end_date.seconds) * 1000
              );

              let start_date = get_month_and_year(start_date_raw);
              let end_date = get_month_and_year(end_date_raw);

              let date_to_show = get_date_to_show(
                start_date,
                end_date === "Jul 1998" ? "Present" : end_date
              );
              const logo = logoFor(job.company);
              return (
                <article key={index}>
                  <div className="job-head">
                    {logo && (
                      <img
                        className="job-logo"
                        src={`${process.env.PUBLIC_URL}/logos/${logo}`}
                        alt={job.company}
                      />
                    )}
                    <div className="job-info">
                      <div className="job-title">
                        <span className="job-dot" aria-hidden="true" />
                        <h3>
                          {job.title} — {job.company}
                        </h3>
                      </div>
                      <p className="job-dates">
                        {date_to_show}
                        {job.place ? ` · ${job.place}` : ""}
                      </p>
                    </div>
                  </div>
                  {jobBlocks(job.desc).map((block, blockIndex) =>
                    block.type === "ul" ? (
                      <ul key={blockIndex}>
                        {block.items.map((item, itemIndex) => (
                          <li key={itemIndex}>{item}</li>
                        ))}
                      </ul>
                    ) : (
                      <p key={blockIndex}>{block.items[0]}</p>
                    )
                  )}
                </article>
              );
            })}
      </div>
    </section>
  );
}
