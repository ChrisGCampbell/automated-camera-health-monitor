import React from "react";

export default function Home() {
  return (
    <section>
      <h1>Camera diagnostics</h1>
      <ul>
        <li><a href="/cameraTest">Test cameras</a></li>
        <li><a href="/schedule-cameraTest">Schedule a test</a></li>
        <li><a href="/camera-detail-report">Camera detail report</a></li>
        <li><a href="/camera-image-report">Camera image report</a></li>
      </ul>
    </section>
  );
}
