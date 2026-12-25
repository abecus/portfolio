import React, { useState, useEffect } from "react";
import { FaArrowRight } from "react-icons/fa";
import FractalFern from "./FractalFern";

const EMAIL = "abdulsalamone@gmail.com";
const words = ["Developer", "Programmer", "Creator", "Problem Solver."];

export default function Home() {
  const [index, setIndex] = useState(0);
  const [subIndex, setSubIndex] = useState(0);
  const [blink, setBlink] = useState(true);
  const [reverse, setReverse] = useState(false);

  // typeWriter
  useEffect(() => {
    if (index === words.length - 1 && subIndex === words[index].length) {
      return;
    }

    if (
      subIndex === words[index].length + 1 &&
      index !== words.length - 1 &&
      !reverse
    ) {
      setReverse(true);
      return;
    }

    if (subIndex === 0 && reverse) {
      setReverse(false);
      setIndex((prev) => prev + 1);
      return;
    }

    const timeout = setTimeout(() => {
      setSubIndex((prev) => prev + (reverse ? -1 : 1));
    }, Math.max(reverse ? 75 : subIndex === words[index].length ? 1000 : 150, parseInt(Math.random() * 350)));

    return () => clearTimeout(timeout);
  }, [subIndex, index, reverse]);

  // blinker
  useEffect(() => {
    // console.log("count2...")
    const timeout2 = setTimeout(() => {
      setBlink((prev) => !prev);
    }, 500);
    return () => clearTimeout(timeout2);
  }, [blink]);

  return (
    <div className="home" id="home">
      <FractalFern />
      <div className="home__content">
        <div className="top-line">
          <h1 className="name">
            Abdul <span className="name__last">Salam</span>
          </h1>
          <h1 className="top-line__typed">
            The {`${words[index].substring(0, subIndex)}${blink ? "|" : " "}`}
          </h1>
        </div>
        <div className="home__bio">
          <p>
            Engineering Physics graduate from Delhi Technological University,
            with a major in Electronics and a minor in Robotics. A lifelong
            learner who enjoys solving complex problems across robotics,
            mathematics and physics, and who has built and maintained
            full-stack projects from scratch.
          </p>
          <p>
            Trying to solve something complex?{" "}
            <span className="text-accent">Let's solve it together.</span>
          </p>
          <p className="faded">
            Don't hesitate to ask me anything, or just get in touch.
          </p>
          <p>
            <a
              className="home__email-button"
              href={`mailto:${EMAIL}?subject=${encodeURIComponent(
                "Hello from portfolio."
              )}&body=${encodeURIComponent(
                "Hi Abdul,\n\nThis message is coming from your portfolio website.\n\n"
              )}`}
            >
              Email Me <FaArrowRight />
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
