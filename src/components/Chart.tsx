type Props = { sys: number; dia: number };

function BloodPressureChart({ sys, dia }: Props) {
  const x = ((129 + ((dia - 40) / 60) * 706) / 865) * 100;
  const y = 79 - ((sys - 70) / 120) * 73;

  return (
    <div style={{ position: "relative", maxWidth: 865 }}>
      <img
        src="/bp-chart.webp"
        alt="Blood pressure classification chart"
        style={{ width: "100%", display: "block" }}
      />
      <span
        role="img"
        aria-label={`Reading ${sys} over ${dia}`}
        style={{
          position: "absolute",
          left: `${x}%`,
          top: `${y}%`,
          transform: "translate(-50%, -50%)",
          width: 14,
          height: 14,
          borderRadius: "50%",
          background: "#111",
          border: "2px solid white",
        }}
      />
    </div>
  );
}

export default BloodPressureChart;
