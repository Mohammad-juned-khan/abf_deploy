export const CornerIcon = ({ itemsCount, className = "" }) => {
  const ITEM_HEIGHT = 40;
  const START_Y = 16;
  const ARM_LENGTH = 12;
  const RADIUS = 4;
  const STROKE_WIDTH = 1.4;

  const X_SPINE = 6;
  const X_ARM_START = 7;
  const X_CURVE_END = X_SPINE + RADIUS;

  const SVG_WIDTH = X_ARM_START + ARM_LENGTH + 2;

  const LAST_CENTER_Y = START_Y + (itemsCount - 1) * ITEM_HEIGHT;

  //  extend spine so last curve is visible
  const SPINE_END_Y = LAST_CENTER_Y + RADIUS + 1;
  const TOTAL_HEIGHT = SPINE_END_Y + STROKE_WIDTH;

  const generatePath = () => {
    let d = "";

    // ───── vertical backbone ─────
    d += `M ${X_SPINE} 0 V ${SPINE_END_Y}\n`;

    for (let i = 0; i < itemsCount; i++) {
      const centerY = START_Y + i * ITEM_HEIGHT;
      const isLast = i === itemsCount - 1;

      if (isLast) {
        // ✅ LAST ITEM → true CSS-like L-shape
        d += `
          M ${X_SPINE} ${centerY - RADIUS}
          V ${centerY}
          A ${RADIUS} ${RADIUS} 0 0 0 ${X_CURVE_END} ${centerY + RADIUS}
          H ${X_CURVE_END + 7}
        `;
      } else {
        // normal items
        d += `
          M ${X_SPINE} ${centerY - RADIUS}
          A ${RADIUS} ${RADIUS} 0 0 0 ${X_CURVE_END} ${centerY}
          H ${X_ARM_START + ARM_LENGTH}
        `;
      }
    }

    return d;
  };

  return (
    <svg
      className={className}
      width={SVG_WIDTH}
      height={TOTAL_HEIGHT}
      viewBox={`0 0 ${SVG_WIDTH} ${TOTAL_HEIGHT}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d={generatePath()}
        stroke="#2DAFE64D"
        strokeWidth={STROKE_WIDTH}
        //   stroke="#2DAFE6"
        //         strokeWidth="1.4"
        strokeOpacity="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default CornerIcon;
