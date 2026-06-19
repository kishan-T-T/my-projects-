import { Check, Info } from "lucide-react";

export default function PriceList() {
  const kiaPricing = [
    { hours: "2 HOURS", km: "20 KM", price: 1200 },
    { hours: "4 HOURS", km: "40 KM", price: 2200 },
    { hours: "6 HOURS", km: "60 KM", price: 3200 },
    { hours: "8 HOURS", km: "80 KM", price: 3700 },
    { hours: "10 HOURS", km: "100 KM", price: 4200 },
    { hours: "FULL DAY", km: "150 KM", price: 5000 },
  ];

  const sedanPricing = {
    perKm: 13,
    extraHours: 300,
    extraKm: 14,
    notes: "Parking, Driver Bata, and Toll Extra"
  };

  const tourPricing = [
    { name: "SRINGERI", price: 3500 },
    { name: "SRINGERI & HORANADU", price: 6000 },
    { name: "DHARMASTALA", price: 4000 },
    { name: "DHARMASTALA & SUBRAMANYA", price: 6000 },
    { name: "KOLLUR", price: 4000 },
    { name: "MURUDESHWARA", price: 4500 },
    { name: "KOLLUR & MURUDESHWAR", price: 6000 },
  ];

  return (
    <section id="pricing" className="py-20 bg-slate-50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <span className="text-gold font-semibold text-sm uppercase tracking-wider">Pricing List</span>
          <h2 className="text-3xl md:text-4xl font-bold text-navy mt-2">Affordable Rates</h2>
          <p className="text-slate-600 mt-4 max-w-2xl mx-auto">
            Transparent pricing with no hidden charges for all our services
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* KIA CARENS Pricing */}
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-slate-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-navy">KIA CARENS (6+1)</h3>
              <span className="bg-gold/10 text-gold px-3 py-1 rounded-full text-xs font-bold uppercase">Best Value</span>
            </div>
            <div className="space-y-4">
              {kiaPricing.map((item, index) => (
                <div key={index} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                  <div className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-gold" />
                    <span className="font-medium text-slate-700">{item.hours} ({item.km})</span>
                  </div>
                  <span className="text-xl font-bold text-navy">₹{item.price}</span>
                </div>
              ))}
            </div>
            <div className="mt-8 grid grid-cols-2 gap-4">
              <div className="bg-slate-50 p-4 rounded-xl">
                <p className="text-xs text-slate-500 uppercase font-bold mb-1">Extra Hour</p>
                <p className="text-lg font-bold text-navy">₹400</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-xl">
                <p className="text-xs text-slate-500 uppercase font-bold mb-1">Extra KM</p>
                <p className="text-lg font-bold text-navy">₹17</p>
              </div>
            </div>
          </div>

          {/* Sedan & Outstation Pricing */}
          <div className="space-y-8">
            <div className="bg-white rounded-2xl shadow-lg p-8 border border-slate-100">
              <h3 className="text-2xl font-bold text-navy mb-6">Premium Sedan</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-navy p-4 rounded-xl text-white">
                  <p className="text-xs text-white/70 uppercase font-bold mb-1">Per KM</p>
                  <p className="text-xl font-bold">₹13</p>
                </div>
                <div className="bg-navy p-4 rounded-xl text-white">
                  <p className="text-xs text-white/70 uppercase font-bold mb-1">Extra Hour</p>
                  <p className="text-xl font-bold">₹300</p>
                </div>
                <div className="bg-navy p-4 rounded-xl text-white">
                  <p className="text-xs text-white/70 uppercase font-bold mb-1">Extra KM</p>
                  <p className="text-xl font-bold">₹14</p>
                </div>
              </div>
              <p className="mt-4 text-sm text-slate-500 italic">
                * Parking, Driver Bata, and Toll Extra
              </p>
            </div>

            <div className="bg-gold text-navy rounded-2xl shadow-lg p-8">
              <h3 className="text-2xl font-bold mb-4">Outstation Pricing</h3>
              <div className="flex items-center justify-between py-4 border-b border-navy/10">
                <span className="font-bold">PER KM RATE</span>
                <span className="text-2xl font-extrabold">₹17</span>
              </div>
              <p className="mt-4 text-sm font-medium">
                Toll and Permit Extra. 2-way only.
              </p>
            </div>
          </div>
        </div>

        {/* Tour Package Pricing */}
        <div className="bg-navy text-white rounded-2xl shadow-xl p-8 md:p-12 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gold/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
          <div className="relative z-10">
            <h3 className="text-3xl font-bold mb-8">Tour Package Pricing</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
              {tourPricing.map((tour, index) => (
                <div key={index} className="flex items-center justify-between py-3 border-b border-white/10">
                  <span className="font-medium text-white/90">{tour.name}</span>
                  <span className="text-xl font-bold text-gold">₹{tour.price}</span>
                </div>
              ))}
            </div>
            <div className="mt-10 flex items-start gap-3 bg-white/5 p-4 rounded-xl border border-white/10">
              <Info className="w-6 h-6 text-gold shrink-0 mt-0.5" />
              <p className="text-sm text-white/70">
                Package prices are inclusive of driver bata and standard sightseeing. Parking and entry fees extra where applicable.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}