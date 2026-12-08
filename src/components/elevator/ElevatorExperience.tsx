
"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, ArrowRight, DoorOpen } from "lucide-react";
import AuthControls from "../auth/AuthControls";

const floors = [
  {
    number: "05",
    label: "WELCOME",
    title: "A place beyond\nordinary spaces.",
    description:
      "An independent exhibition space where creativity, architecture and digital art meet.",
    action: "Discover the exhibition",
  },
  {
    number: "04",
    label: "OUR CONCEPT",
    title: "More than\njust a gallery.",
    description:
      "A virtual environment designed to bring artists, designers and curious minds together.",
    action: "Explore our concept",
  },
  {
    number: "03",
    label: "THE COMMUNITY",
    title: "Created by\npeople, for people.",
    description:
      "Discover independent creators, their projects, ideas and personal collections.",
    action: "Meet the community",
  },
  {
    number: "02",
    label: "THE EXHIBITION",
    title: "Every room\nhas a story.",
    description:
      "Walk through unique spaces, explore artwork and discover what other creators have built.",
    action: "Discover the spaces",
  },
  {
    number: "01",
    label: "YOUR JOURNEY BEGINS",
    title: "The doors\nare waiting.",
    description:
      "Step outside the elevator and enter a world built around creativity.",
    action: "Enter the exhibition",
  },
];

export default function ElevatorExperience() {
  const [activeFloor, setActiveFloor] = useState("05");
  const rootRef = useRef<HTMLDivElement>(null);
  const floorNumberRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const root = rootRef.current;

    if (!root) return;

    const context = gsap.context(() => {
      const sections = Array.from(
        root.querySelectorAll<HTMLElement>("[data-floor]"),
      );

      sections.forEach((section, index) => {
        const content = section.querySelector(".section-content");

        if (!content) return;

        const elements = content.querySelectorAll(
          ".section-eyebrow, .section-title, .section-description, .text-link, .primary-button",
        );

        if (index === 0) {
          gsap.fromTo(
            elements,
            {
              autoAlpha: 0,
              y: 28,
            },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.9,
              stagger: 0.13,
              ease: "power3.out",
              delay: 0.2,
            },
          );
        } else {
          gsap.fromTo(
            elements,
            {
              autoAlpha: 0,
              y: 28,
            },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.85,
              stagger: 0.12,
              ease: "power3.out",
              scrollTrigger: {
                trigger: section,
                start: "top 75%",
                toggleActions: "play none none reverse",
              },
            },
          );
        }

        ScrollTrigger.create({
          trigger: section,
          start: "top center",
          end: "bottom center",
          onEnter: () => setActiveFloor(section.dataset.floor ?? "05"),
          onEnterBack: () => setActiveFloor(section.dataset.floor ?? "05"),
        });
      });
    }, root);

    ScrollTrigger.refresh();

    return () => {
      context.revert();
    };
  }, []);

  useEffect(() => {
    if (!floorNumberRef.current) return;

    gsap.fromTo(
      floorNumberRef.current,
      {
        y: 8,
        autoAlpha: 0,
      },
      {
        y: 0,
        autoAlpha: 1,
        duration: 0.35,
        ease: "power2.out",
      },
    );
  }, [activeFloor]);

  return (
    <div ref={rootRef}>
      <div className="elevator-background" aria-hidden="true">
        <div className="elevator-ceiling" />

        <div className="elevator-side elevator-side-left">
          <div className="side-panel" />
          <div className="wall-sconce">
            <span />
          </div>
        </div>

        <div className="elevator-side elevator-side-right">
          <div className="side-panel" />
          <div className="wall-sconce">
            <span />
          </div>
        </div>

        <div className="elevator-back">
          <div className="back-frame">
            <div className="back-panel">
              <div className="panel-decoration" />
              <div className="panel-decoration" />
              <div className="panel-decoration" />
            </div>
          </div>
        </div>

        <div className="elevator-floor" />
        <div className="elevator-vignette" />
      </div>

      <header className="site-header">
        <a href="#" className="brand">
          <span className="brand-mark">H</span>
          <span>HOTEL EXHIBITION</span>
        </a>

        <nav className="header-auth">
          <AuthControls />
        </nav>

        <div className="floor-indicator">
          <span className="indicator-label">CURRENT FLOOR</span>
          <span className="indicator-number" ref={floorNumberRef}>
            {activeFloor}
          </span>
          <span className="indicator-status">
            <span className="status-dot" />
            IN MOTION
          </span>
        </div>
      </header>

      <main>
        {floors.map((floor, index) => (
          <section
            key={floor.number}
            id={`floor-${floor.number}`}
            data-floor={floor.number}
            className={`floor-section ${
              index === 0 ? "first-section" : ""
            } ${index === floors.length - 1 ? "last-section" : ""}`}
          >
            <div className="section-content">
              <div className="section-eyebrow">
                <span className="eyebrow-line" />
                {floor.label}
              </div>

              <h1 className="section-title">
                {floor.title.split("\n").map((line, lineIndex) => (
                  <span key={lineIndex}>
                    {line}
                    {lineIndex === 0 && <br />}
                  </span>
                ))}
              </h1>

              <p className="section-description">
                {floor.description}
              </p>

              {index === floors.length - 1 ? (
                <button className="primary-button" type="button">
                  <DoorOpen size={17} strokeWidth={1.5} />
                  {floor.action}
                  <ArrowRight size={16} strokeWidth={1.5} />
                </button>
              ) : (
                <a
                  href={`#floor-${floors[index + 1]?.number}`}
                  className="text-link"
                >
                  {floor.action}
                  <ArrowRight size={16} strokeWidth={1.5} />
                </a>
              )}
            </div>

            <div className="section-index">
              <span>0{index + 1}</span>
              <span className="index-divider" />
              <span>05</span>
            </div>

            {index === 0 && (
              <div className="scroll-indicator">
                <span>SCROLL TO DESCEND</span>
                <ArrowDown size={16} strokeWidth={1.5} />
              </div>
            )}
          </section>
        ))}
      </main>

      <footer className="site-footer">
        <a href="#" className="footer-brand">
          HOTEL EXHIBITION
        </a>

        <span>AN OPEN SPACE FOR CREATIVE MINDS</span>

        <span>© 2026 HOTEL EXHIBITION</span>
      </footer>
    </div>
  );
}
