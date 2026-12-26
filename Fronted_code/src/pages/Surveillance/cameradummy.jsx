          <div className="grid gap-6 grid-cols-1 sm:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
            {cameras.map((cam, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl border border-[#EAF6FE] overflow-hidden"
              >
                <div className="bg-[#EAF6FE] text-[#2480C3] font-semibold text-sm py-2 text-center border-b">
                  {cam.camera_name}
                </div>

                <div className="aspect-[600/382] bg-black relative rounded-xl overflow-hidden">
                  {!playingCameras[index] && (
                    <button
                      onClick={() => handlePlay(index)}
                      className="absolute inset-0 flex flex-col items-center justify-center
                        bg-gradient-to-br from-black/90 to-black/70 text-white"
                    >
                      <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center">
                        ▶
                      </div>
                      <span className="mt-3 text-sm">Play Stream</span>
                    </button>
                  )}

                  {playingCameras[index] && (
                    <>
                      {/* old iframe */}
                      <iframe
                        src={cam.stream_url}
                        className="w-full h-full"
                        allow="autoplay; fullscreen"
                        allowFullScreen
                        title={cam.camera_name}
                        style={{ border: 'none' }}
                      />

                      <div className="absolute top-2 left-2 right-2 flex justify-between px-3 py-1.5 bg-black/40 rounded-lg">
                        <span className="text-xs text-white flex items-center gap-2">
                          <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                          LIVE
                        </span>

                        <button
                          onClick={() => handleStop(index)}
                          className="w-8 h-8 rounded-full bg-white/10 text-white"
                        >
                          ❚❚
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>