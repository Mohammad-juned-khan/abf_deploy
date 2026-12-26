


import cv2
from ultralytics import YOLO

VIDEO_PATH = r"D:\Neha_Projects\Anode\newvisit.mp4"
MODEL_PATH = r"D:\Neha_Projects\Anode\besttttttt_5feb_anode.pt"

PACKET_CLASS_ID = 2
CONF = 0.8
IOU = 0.5

WINDOW_NAME = "Packet Counter"

model = YOLO(MODEL_PATH)
cap = cv2.VideoCapture(VIDEO_PATH)

if not cap.isOpened():
    raise RuntimeError("Cannot open video")

# 👇 Make window resizable & smaller
cv2.namedWindow(WINDOW_NAME, cv2.WINDOW_NORMAL)
cv2.resizeWindow(WINDOW_NAME, 900, 600)

total_packet_count = 0
counted_ids = set()

while True:
    ret, frame = cap.read()
    if not ret:
        break

    results = model.track(
        source=frame,
        persist=True,
        conf=CONF,
        iou=IOU,
        classes=[PACKET_CLASS_ID],
        verbose=False
    )[0]

    if results.boxes is not None and results.boxes.xyxy is not None:
        boxes = results.boxes.xyxy.cpu().numpy().astype(int)
        ids = results.boxes.id.cpu().numpy().astype(int) if results.boxes.id is not None else None

        for i, (x1, y1, x2, y2) in enumerate(boxes):
            tid = int(ids[i]) if ids is not None else -1

            if tid != -1 and tid not in counted_ids:
                counted_ids.add(tid)
                total_packet_count += 1

            cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)

            cv2.putText(
                frame,
                f"Packet ID:{tid}",
                (x1, max(25, y1 - 10)),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.7,
                (0, 255, 0),
                2
            )

    cv2.putText(
        frame,
        f"Total Packets: {total_packet_count}",
        (40, 80),
        cv2.FONT_HERSHEY_SIMPLEX,
        1.5,
        (30, 30, 30),
        4
    )

    cv2.imshow(WINDOW_NAME, frame)

    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()
