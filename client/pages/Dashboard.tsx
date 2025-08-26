import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  DollarSign,
  Package,
  Users,
  BarChart3,
} from "lucide-react";
import Layout from "../components/Layout";
import MetricCard from "../components/MetricCard";
import ChartCard from "../components/ChartCard";

export default function Dashboard() {
  const [cropYieldData, setCropYieldData] = useState(null);
  const [priceIndexData, setPriceIndexData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalyticsData = async () => {
      try {
        const [yieldResponse, priceResponse] = await Promise.all([
          fetch('/api/analytics/crop-yield-forecast'),
          fetch('/api/analytics/supply-price-index')
        ]);

        const yieldData = await yieldResponse.json();
        const priceData = await priceResponse.json();

        if (yieldData.success) setCropYieldData(yieldData.data);
        if (priceData.success) setPriceIndexData(priceData.data);
      } catch (error) {
        console.error('Error fetching analytics data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalyticsData();
  }, []);

  if (loading) {
    return (
      <Layout>
        <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-hidden">
          <div className="max-w-7xl mx-auto">
            <div className="text-center py-8">
              <div className="text-[#45A180] text-lg font-['Lexend']">Loading analytics data...</div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          {/* Header Section */}
          <div className="mb-6 lg:mb-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#0D1C17] font-['Lexend'] mb-2">
              Dashboard
            </h1>
            <p className="text-[#45A180] text-sm sm:text-base font-['Lexend']">
              Welcome back! Here's your agricultural supply chain overview.
            </p>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-6 lg:mb-8">
            <MetricCard
              title="Total Spend"
              value="$247,891"
              change="+12.5%"
              changeType="positive"
              icon={<DollarSign className="w-5 h-5 sm:w-6 sm:h-6" />}
            />
            <MetricCard
              title="Avg Order Value"
              value="$4,850"
              change="+5.2%"
              changeType="positive"
              icon={<BarChart3 className="w-5 h-5 sm:w-6 sm:h-6" />}
            />
            <MetricCard
              title="Delivery Rate"
              value="96.8%"
              change="+2.1%"
              changeType="positive"
              icon={<Package className="w-5 h-5 sm:w-6 sm:h-6" />}
            />
            <MetricCard
              title="Active Suppliers"
              value="42"
              change="+3"
              changeType="positive"
              icon={<Users className="w-5 h-5 sm:w-6 sm:h-6" />}
            />
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 gap-6 lg:gap-8">
            {/* Charts and Data */}
            <div className="space-y-6">
              {/* Purchase Recommendations */}
              <div className="bg-white rounded-xl border border-[#E5E8EB] p-4 sm:p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
                  <h2 className="text-[#0D1C17] text-lg sm:text-xl font-bold font-['Lexend']">
                    Purchase Recommendations
                  </h2>
                  <span className="text-[#45A180] text-sm font-medium font-['Lexend']">
                    AI-Powered Recommendations
                  </span>
                </div>

                {/* Responsive Table */}
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="inline-block min-w-full align-middle">
                    <div className="overflow-hidden">
                      <table className="min-w-full">
                        <thead>
                          <tr className="border-b border-[#E5E8EB]">
                            <th className="text-left py-3 px-4 text-[#45A180] text-sm font-medium font-['Lexend']">
                              Item
                            </th>
                            <th className="text-left py-3 px-4 text-[#45A180] text-sm font-medium font-['Lexend'] hidden sm:table-cell">
                              Current Stock
                            </th>
                            <th className="text-left py-3 px-4 text-[#45A180] text-sm font-medium font-['Lexend']">
                              Recommended
                            </th>
                            <th className="text-left py-3 px-4 text-[#45A180] text-sm font-medium font-['Lexend'] hidden md:table-cell">
                              Cost
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-b border-[#F0F0F0]">
                            <td className="py-3 px-4">
                              <div className="font-medium text-[#0D1C17] text-sm font-['Lexend']">
                                Nitrogen Fertilizer
                              </div>
                              <div className="text-[#45A180] text-xs font-['Lexend'] sm:hidden">
                                Current: 45 bags
                              </div>
                            </td>
                            <td className="py-3 px-4 text-[#0D1C17] text-sm font-['Lexend'] hidden sm:table-cell">
                              45 bags
                            </td>
                            <td className="py-3 px-4 text-[#0D1C17] text-sm font-bold font-['Lexend']">
                              100 bags
                            </td>
                            <td className="py-3 px-4 text-[#0D1C17] text-sm font-['Lexend'] hidden md:table-cell">
                              $2,750
                            </td>
                          </tr>
                          <tr className="border-b border-[#F0F0F0]">
                            <td className="py-3 px-4">
                              <div className="font-medium text-[#0D1C17] text-sm font-['Lexend']">
                                Corn Seeds
                              </div>
                              <div className="text-[#45A180] text-xs font-['Lexend'] sm:hidden">
                                Current: 12 bags
                              </div>
                            </td>
                            <td className="py-3 px-4 text-[#0D1C17] text-sm font-['Lexend'] hidden sm:table-cell">
                              12 bags
                            </td>
                            <td className="py-3 px-4 text-[#0D1C17] text-sm font-bold font-['Lexend']">
                              50 bags
                            </td>
                            <td className="py-3 px-4 text-[#0D1C17] text-sm font-['Lexend'] hidden md:table-cell">
                              $3,200
                            </td>
                          </tr>
                          <tr>
                            <td className="py-3 px-4">
                              <div className="font-medium text-[#0D1C17] text-sm font-['Lexend']">
                                Pesticide
                              </div>
                              <div className="text-[#45A180] text-xs font-['Lexend'] sm:hidden">
                                Current: 8 gallons
                              </div>
                            </td>
                            <td className="py-3 px-4 text-[#0D1C17] text-sm font-['Lexend'] hidden sm:table-cell">
                              8 gallons
                            </td>
                            <td className="py-3 px-4 text-[#0D1C17] text-sm font-bold font-['Lexend']">
                              25 gallons
                            </td>
                            <td className="py-3 px-4 text-[#0D1C17] text-sm font-['Lexend'] hidden md:table-cell">
                              $850
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>

              {/* Analytics Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
                {/* Crop Yield Forecast */}
                <div className="bg-white rounded-xl border border-[#E5E8EB] p-4 sm:p-6 shadow-sm">
                  <h2 className="text-[#0D1C17] text-lg sm:text-xl font-bold font-['Lexend'] mb-4">
                    Crop Yield Forecast
                  </h2>
                  {cropYieldData && (
                    <div className="space-y-4">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-[#45A180] font-['Lexend']">Forecast Accuracy</span>
                        <span className="text-[#0D1C17] font-bold font-['Lexend']">{cropYieldData.overview?.forecast_accuracy || 0}%</span>
                      </div>
                      <div className="space-y-3">
                        {(cropYieldData.forecasts || []).length > 0 ? (
                          (cropYieldData.forecasts || []).slice(0, 3).map((forecast, index) => (
                            <div key={index} className="flex justify-between items-center p-3 bg-[#F7FCFA] rounded-lg">
                              <div>
                                <div className="text-[#0D1C17] font-medium font-['Lexend'] capitalize">{forecast.crop_type || 'Unknown'}</div>
                                <div className="text-[#45A180] text-xs font-['Lexend']">Confidence: {forecast.confidence_level || 0}%</div>
                              </div>
                              <div className="text-right">
                                <div className={`text-sm font-bold font-['Lexend'] ${(forecast.yield_change_percent || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                  {(forecast.yield_change_percent || 0) >= 0 ? '+' : ''}{forecast.yield_change_percent || 0}%
                                </div>
                                <div className="text-[#45A180] text-xs font-['Lexend']">{forecast.forecasted_yield || 0} bu/ac</div>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="text-center p-4">
                            <div className="text-[#45A180] text-sm font-['Lexend']">
                              {cropYieldData?.overview?.error || "No forecast data available"}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Supply Price Index */}
                <div className="bg-white rounded-xl border border-[#E5E8EB] p-4 sm:p-6 shadow-sm">
                  <h2 className="text-[#0D1C17] text-lg sm:text-xl font-bold font-['Lexend'] mb-4">
                    Supply Price Index
                  </h2>
                  {priceIndexData && (
                    <div className="space-y-4">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-[#45A180] font-['Lexend']">Current Index</span>
                        <div className="text-right">
                          <span className="text-[#0D1C17] font-bold font-['Lexend']">{priceIndexData.overview?.current_index || 0}</span>
                          <span className={`ml-2 text-xs font-['Lexend'] ${(priceIndexData.overview?.index_change || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {(priceIndexData.overview?.index_change || 0) >= 0 ? '+' : ''}{priceIndexData.overview?.index_change || 0}%
                          </span>
                        </div>
                      </div>
                      <div className="space-y-3">
                        {(priceIndexData.categories || []).length > 0 ? (
                          (priceIndexData.categories || []).map((category, index) => (
                            <div key={index} className="flex justify-between items-center p-3 bg-[#F7FCFA] rounded-lg">
                              <div>
                                <div className="text-[#0D1C17] font-medium font-['Lexend'] capitalize">{category.category || 'Unknown'}</div>
                                <div className="text-[#45A180] text-xs font-['Lexend']">{category.trend || 'stable'}</div>
                              </div>
                              <div className="text-right">
                                <div className="text-[#0D1C17] text-sm font-bold font-['Lexend']">{category.current_price_index || 0}</div>
                                <div className={`text-xs font-['Lexend'] ${(category.price_change_percent || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                  {(category.price_change_percent || 0) >= 0 ? '+' : ''}{category.price_change_percent || 0}%
                                </div>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="text-center p-4">
                            <div className="text-[#45A180] text-sm font-['Lexend']">
                              {priceIndexData?.overview?.error || "No price index data available"}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </Layout>
  );
}
