/** Keep the receiver in view while a station's code is loading. */
export default function RouteBoot() {
  return (
    <div className="route-boot desk" role="status">
      <div className="desk-room">
        <div className="desk-glass">
          <div className="row-span-3 grid place-content-center gap-4 text-center font-mono tracking-widest text-[#91ded1]">
            TUNING IN
            <div className="boot-scan" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  )
}
