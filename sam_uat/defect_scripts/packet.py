

import cv2
import os
import numpy as np
import easyocr
from ultralytics import YOLO
from collections import defaultdict

# ══════════════════════════════════════════
# CONFIG
# ══════════════════════════════════════════

VIDEO_SOURCE    = r"D:\Neha_Projects\Anode\newvisitfebupdavideo\IMG_6283.MOV"
YOLO_MODEL_PATH = r"D:\Neha_Projects\Anode\besttttttt_5feb_anode.pt"
SAVE_DIR        = r"D:\Neha_Projects\Anode\Detected_Packets"

USE_GPU = True

WIN_WIDTH  = 1280
WIN_HEIGHT = 720

CLS_FRONT_ANODE  = 0
CLS_BACK_ANODE   = 1
CLS_PACKET       = 2
CLS_ANODE_NUMBER = 3

PACKET_CONF = 0.75
STABILITY_REQUIRED = 8
MOVEMENT_TOLERANCE = 8
EXPECTED_ANODES = 7


# ══════════════════════════════════════════
# OCR IMPROVEMENT PIPELINE
# ══════════════════════════════════════════

def enhance_for_ocr(img):

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    gray = cv2.resize(gray, None, fx=3, fy=3, interpolation=cv2.INTER_CUBIC)

    clahe = cv2.createCLAHE(clipLimit=4.0, tileGridSize=(8,8))
    gray = clahe.apply(gray)

    blur = cv2.GaussianBlur(gray,(3,3),0)

    edges = cv2.Canny(blur,50,150)

    sharpen_kernel = np.array([
        [-1,-1,-1],
        [-1, 9,-1],
        [-1,-1,-1]
    ])

    sharp = cv2.filter2D(gray,-1,sharpen_kernel)

    thr1 = cv2.adaptiveThreshold(
        sharp,
        255,
        cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv2.THRESH_BINARY,
        31,
        5
    )

    thr2 = cv2.adaptiveThreshold(
        sharp,
        255,
        cv2.ADAPTIVE_THRESH_MEAN_C,
        cv2.THRESH_BINARY,
        31,
        5
    )

    return [gray, sharp, edges, thr1, thr2]


def clean_text(text):

    text = text.strip().replace(" ","")

    replace = {
        "O":"0",
        "D":"0",
        "Q":"0",
        "S":"5",
        "B":"8"
    }

    for k,v in replace.items():
        text = text.replace(k,v)

    text = ''.join([c for c in text if c.isdigit()])

    return text


def run_ocr(crop, reader):

    if crop is None or crop.size == 0:
        return "UNREAD"

    processed_imgs = enhance_for_ocr(crop)

    best_text = ""

    for img in processed_imgs:

        results = reader.readtext(img, detail=0)

        for r in results:

            txt = clean_text(r)

            if len(txt) >= 6:

                if len(txt) > len(best_text):
                    best_text = txt

    if best_text == "":
        return "UNREAD"

    return best_text


# ══════════════════════════════════════════
# ROI SELECTION
# ══════════════════════════════════════════

def select_roi(frame):

    h,w = frame.shape[:2]

    scale = min(WIN_WIDTH/w, WIN_HEIGHT/h)

    resized = cv2.resize(frame,(int(w*scale),int(h*scale)))

    cv2.namedWindow("Select ROI",cv2.WINDOW_NORMAL)
    cv2.resizeWindow("Select ROI",WIN_WIDTH,WIN_HEIGHT)

    roi = cv2.selectROI("Select ROI",resized,False)

    cv2.destroyWindow("Select ROI")

    rx,ry,rw,rh = roi

    RX = int(rx/scale)
    RY = int(ry/scale)
    RW = int(rw/scale)
    RH = int(rh/scale)

    return RX,RY,RW,RH


# ══════════════════════════════════════════
# MAIN ENGINE
# ══════════════════════════════════════════

def main():

    os.makedirs(SAVE_DIR,exist_ok=True)

    print("Loading YOLO...")
    model = YOLO(YOLO_MODEL_PATH)

    print("Loading OCR...")
    reader = easyocr.Reader(['en'],gpu=USE_GPU)

    cap = cv2.VideoCapture(VIDEO_SOURCE)

    ret,first_frame = cap.read()
    if not ret:
        return

    RX,RY,RW,RH = select_roi(first_frame)

    processed_ids = set()
    stability = defaultdict(int)
    last_center = {}

    status_msg="System Ready"

    WIN_NAME="Anode Analytics"

    cv2.namedWindow(WIN_NAME,cv2.WINDOW_NORMAL)
    cv2.resizeWindow(WIN_NAME,WIN_WIDTH,WIN_HEIGHT)

    while True:

        ret,frame = cap.read()
        if not ret:
            break

        roi_img = frame[RY:RY+RH, RX:RX+RW].copy()

        results = model.track(roi_img,persist=True,conf=0.3,verbose=False)[0]

        if results.boxes is not None and results.boxes.id is not None:

            boxes = results.boxes.xyxy.cpu().numpy().astype(int)
            ids = results.boxes.id.cpu().numpy().astype(int)
            clss = results.boxes.cls.cpu().numpy().astype(int)
            confs = results.boxes.conf.cpu().numpy()

            for i,tid in enumerate(ids):

                x1,y1,x2,y2 = boxes[i]

                gx1,gy1,gx2,gy2 = x1+RX,y1+RY,x2+RX,y2+RY

                color=(255,128,0)

                if clss[i]==CLS_PACKET:
                    color=(0,255,0)

                if clss[i]==CLS_ANODE_NUMBER:
                    color=(255,0,255)

                cv2.rectangle(frame,(gx1,gy1),(gx2,gy2),color,2)

                cv2.putText(frame,f"{model.names[clss[i]]} {tid}",
                            (gx1,gy1-5),
                            cv2.FONT_HERSHEY_SIMPLEX,
                            0.6,color,2)

                if clss[i]==CLS_PACKET and confs[i]>PACKET_CONF:

                    if tid in processed_ids:
                        continue

                    center=((x1+x2)//2,(y1+y2)//2)

                    if tid in last_center:

                        dist=np.linalg.norm(
                            np.array(center)-np.array(last_center[tid])
                        )

                        if dist<MOVEMENT_TOLERANCE:
                            stability[tid]+=1
                        else:
                            stability[tid]=0
                    else:
                        stability[tid]=1

                    last_center[tid]=center

                    if stability[tid]>=STABILITY_REQUIRED:

                        processed_ids.add(tid)

                        final=model(roi_img,conf=0.35,verbose=False)[0]

                        anodes=[]
                        numbers=[]

                        if final.boxes:

                            for b in final.boxes:

                                c=int(b.cls)

                                coords=b.xyxy[0].cpu().numpy().astype(int)

                                cx=(coords[0]+coords[2])//2

                                if c in [CLS_FRONT_ANODE,CLS_BACK_ANODE]:
                                    anodes.append({"cls":c,"cx":cx})

                                if c==CLS_ANODE_NUMBER:
                                    numbers.append(coords)

                        anodes.sort(key=lambda x:x["cx"])

                        if len(anodes)>EXPECTED_ANODES:
                            anodes=anodes[:EXPECTED_ANODES]

                        packet_result=[]

                        if len(anodes)==EXPECTED_ANODES:

                            for a in anodes:

                                if a["cls"]==CLS_BACK_ANODE:
                                    packet_result.append("NA")
                                    continue

                                best="UNREAD"

                                for n in numbers:

                                    cx=(n[0]+n[2])//2

                                    if abs(cx-a["cx"])<110:

                                        pad=8

                                        crop=roi_img[
                                            max(0,n[1]-pad):n[3]+pad,
                                            max(0,n[0]-pad):n[2]+pad
                                        ]

                                        best=run_ocr(crop,reader)

                                        break

                                packet_result.append(best)

                            status_msg=f"PACKET {tid}: {packet_result}"

                            print(status_msg)

                        else:
                            status_msg=f"PACKET {tid}: ERROR"

        disp=cv2.resize(frame,(WIN_WIDTH,WIN_HEIGHT))

        cv2.rectangle(disp,(0,0),(WIN_WIDTH,60),(0,0,0),-1)

        cv2.putText(disp,status_msg,(20,40),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    1,(0,255,0),2)

        cv2.imshow(WIN_NAME,disp)

        if cv2.waitKey(1)&0xFF==ord('q'):
            break

    cap.release()
    cv2.destroyAllWindows()


if __name__=="__main__":
    main()