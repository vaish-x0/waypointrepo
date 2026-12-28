"use client";

import { useState, type FormEvent } from "react";
import {
  addSocialPost,
  contributeToGoalCircle,
  createGoalCircle,
  getGoalCircleProgress,
  INITIAL_GOAL_CIRCLES,
  INITIAL_SOCIAL_FEED,
  joinGoalCircle,
  toggleCheerPost,
  type GoalCircle,
  type GoalCircleCategory,
  type SocialFeedPost,
  type SocialPostCategory,
} from "../../../../modules/play/index.ts";
import { formatINR, rupeesToPaise } from "../../../lib/format.ts";
import styles from "../play.module.css";

type SocialTabProps = {
  onCircleContributed: () => void;
};

export default function SocialTab({ onCircleContributed }: SocialTabProps) {
  const [circles, setCircles] = useState<GoalCircle[]>(INITIAL_GOAL_CIRCLES);
  const [circleName, setCircleName] = useState("");
  const [circleCategory, setCircleCategory] = useState<GoalCircleCategory>("trip");
  const [circleTargetRs, setCircleTargetRs] = useState("25000");
  const [circleError, setCircleError] = useState<string | null>(null);

  const [feed, setFeed] = useState<SocialFeedPost[]>(INITIAL_SOCIAL_FEED);
  const [postHandle, setPostHandle] = useState("CalmPlanner");
  const [postCategory, setPostCategory] = useState<SocialPostCategory>("milestone");
  const [postMessage, setPostMessage] = useState("");
  const [postError, setPostError] = useState<string | null>(null);

  function handleJoin(circleId: string) {
    setCircles((prev) => prev.map((c) => (c.id === circleId ? joinGoalCircle(c, "You") : c)));
  }

  function handleContribute500(circleId: string) {
    setCircles((prev) =>
      prev.map((c) =>
        c.id === circleId ? contributeToGoalCircle(c, "You", 500_00, "Demo check-in") : c,
      ),
    );
    onCircleContributed();
  }

  function handleCreateCircle(e: FormEvent) {
    e.preventDefault();
    setCircleError(null);
    const targetPaise = rupeesToPaise(circleTargetRs);
    if (!circleName.trim() || targetPaise <= 0) {
      setCircleError("Enter a circle name and a positive target amount in ₹.");
      return;
    }
    const created = createGoalCircle({
      id: `circle_${Date.now()}`,
      name: circleName,
      category: circleCategory,
      targetPaise,
      creatorName: "You",
    });
    setCircles((prev) => [created, ...prev]);
    setCircleName("");
  }

  function handlePostSubmit(e: FormEvent) {
    e.preventDefault();
    setPostError(null);
    if (!postMessage.trim()) {
      setPostError("Write a short milestone or reflection before posting.");
      return;
    }
    setFeed((prev) =>
      addSocialPost(prev, {
        handle: postHandle,
        category: postCategory,
        message: postMessage,
      }),
    );
    setPostMessage("");
  }

  return (
    <div className="stack">
      {/* Feature #28: Goal Circles */}
      <section className="card">
        <span className="badge badge-primary">Goal Circles</span>
        <h2 style={{ margin: "0.45rem 0 0.25rem" }}>Shared Savings Circles (Mock Demo)</h2>
        <p className="muted" style={{ marginBottom: "0.9rem" }}>
          Pool progress with friends or family for trips, flat deposits, or events using exact
          paise totals.
        </p>

        <div className="grid-3" style={{ marginBottom: "1rem" }}>
          {circles.map((circle) => {
            const prog = getGoalCircleProgress(circle);
            const joined = circle.members.includes("You");
            return (
              <div
                key={circle.id}
                className="card-subtle"
                style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}
              >
                <div className="row-between">
                  <strong>{circle.name}</strong>
                  <span className="badge badge-comfortable">{prog.progressPct}%</span>
                </div>
                <div className="muted" style={{ fontSize: "0.84rem" }}>
                  Members: {circle.members.join(", ")}
                </div>
                <div className={styles.circleProgressTrack}>
                  <div
                    className={styles.circleProgressFill}
                    style={{ width: `${prog.progressPct}%` }}
                  />
                </div>
                <div className="row-between" style={{ fontSize: "0.86rem" }}>
                  <span>
                    Saved: <strong>{formatINR(prog.savedPaise)}</strong>
                  </span>
                  <span className="muted">Target: {formatINR(prog.targetPaise)}</span>
                </div>
                <div className="row" style={{ marginTop: "auto" }}>
                  {!joined && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleJoin(circle.id)}
                    >
                      Join Circle
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleContribute500(circle.id)}
                  >
                    Contribute ₹500
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <form onSubmit={handleCreateCircle} className="card-subtle">
          <strong style={{ display: "block", marginBottom: "0.55rem" }}>Create a New Circle</strong>
          <div className="grid-3">
            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor="circle-name">Circle Name</label>
              <input
                id="circle-name"
                className="input"
                placeholder="e.g., Ladakh Bike Trip"
                value={circleName}
                onChange={(e) => setCircleName(e.target.value)}
              />
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor="circle-cat">Category</label>
              <select
                id="circle-cat"
                className="select"
                value={circleCategory}
                onChange={(e) => setCircleCategory(e.target.value as GoalCircleCategory)}
              >
                <option value="trip">Trip</option>
                <option value="flat_deposit">Flat Deposit</option>
                <option value="wedding">Wedding</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor="circle-target">Target (₹)</label>
              <input
                id="circle-target"
                className="input"
                type="number"
                min={100}
                step={100}
                value={circleTargetRs}
                onChange={(e) => setCircleTargetRs(e.target.value)}
              />
            </div>
          </div>
          {circleError && (
            <p style={{ color: "var(--danger)", fontSize: "0.86rem", margin: "0.5rem 0 0" }}>
              {circleError}
            </p>
          )}
          <div style={{ marginTop: "0.7rem" }}>
            <button type="submit" className="btn btn-primary btn-sm">
              Create Circle
            </button>
          </div>
        </form>
      </section>

      {/* Feature #39: Finance Social Network */}
      <section className="card">
        <span className="badge badge-primary">Finance Social Network</span>
        <h2 style={{ margin: "0.45rem 0 0.25rem" }}>Anonymous Milestone Feed</h2>
        <p className="muted" style={{ marginBottom: "0.9rem" }}>
          Share calm wins and cheer others on — no account or real personal data needed.
        </p>

        <form onSubmit={handlePostSubmit} className="card-subtle" style={{ marginBottom: "1rem" }}>
          <div className="grid-2">
            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor="post-handle">Anonymous Handle</label>
              <input
                id="post-handle"
                className="input"
                value={postHandle}
                onChange={(e) => setPostHandle(e.target.value)}
              />
            </div>
            <div className="field" style={{ marginBottom: 0 }}>
              <label htmlFor="post-category">Update Type</label>
              <select
                id="post-category"
                className="select"
                value={postCategory}
                onChange={(e) => setPostCategory(e.target.value as SocialPostCategory)}
              >
                <option value="milestone">Milestone</option>
                <option value="goal_win">Goal Win</option>
                <option value="streak">Streak</option>
                <option value="lesson">Lesson</option>
              </select>
            </div>
          </div>
          <div className="field" style={{ marginTop: "0.65rem", marginBottom: "0.65rem" }}>
            <label htmlFor="post-msg">Your Check-in</label>
            <input
              id="post-msg"
              className="input"
              placeholder="e.g., Kept my emergency fund separate and hit 60% of my laptop goal!"
              value={postMessage}
              onChange={(e) => setPostMessage(e.target.value)}
            />
          </div>
          {postError && (
            <p style={{ color: "var(--danger)", fontSize: "0.86rem", margin: "0 0 0.5rem" }}>
              {postError}
            </p>
          )}
          <button type="submit" className="btn btn-primary btn-sm">
            Post Check-in
          </button>
        </form>

        <div className="stack">
          {feed.map((post) => (
            <div key={post.id} className="card-subtle">
              <div className="row-between" style={{ marginBottom: "0.35rem" }}>
                <div className="row">
                  <strong>@{post.handle}</strong>
                  <span className="badge badge-primary" style={{ textTransform: "capitalize" }}>
                    {post.category.replace("_", " ")}
                  </span>
                </div>
                <span className="muted" style={{ fontSize: "0.82rem" }}>
                  {post.createdAtLabel}
                </span>
              </div>
              <p style={{ margin: "0 0 0.6rem", lineHeight: 1.5 }}>{post.message}</p>
              <button
                type="button"
                className={`${styles.cheerBtn} ${post.cheeredByMe ? styles.cheerBtnActive : ""}`}
                onClick={() => setFeed((prev) => toggleCheerPost(prev, post.id))}
              >
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M5.5 7.5V13.5M5.5 7.5L7.8 2.8C8.3 2.8 9.2 3.3 9.2 4.5V6.5H12.3C13 6.5 13.5 7.1 13.4 7.8L12.6 12.4C12.5 13 12 13.5 11.3 13.5H3.5C2.9 13.5 2.5 13.1 2.5 12.5V8.5C2.5 7.9 2.9 7.5 3.5 7.5H5.5Z"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Cheer ({post.cheersCount})
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
