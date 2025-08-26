const express = require("express");
const router = express.Router();
const { supabase } = require("../database/supabase");

// Helper function to fetch crop yield forecast data
const getCropYieldForecastData = async () => {
  try {
    if (!supabase) {
      // Fallback data if no database connection
      return {
        overview: {
          total_crops_tracked: 5,
          average_yield_increase: 12.5,
          forecast_accuracy: 89.3,
          last_updated: new Date().toISOString()
        },
        forecasts: [
          {
            date: "2024-01-26",
            value: 195000,
            trend: "increasing"
          }
        ]
      };
    }

    // Execute the client's SQL query
    const { data, error } = await supabase.rpc('execute_sql', {
      query_text: `
        select
          "_REF_DATE_",
          SUM("VALUE" )
        from public.planting_intentions
        where
          "GEO" = 'Canada'
          and
          "Type of grain" = 'All grains, total'
        GROUP BY "_REF_DATE_"
        ORDER BY "_REF_DATE_" desc
        LIMIT 6
      `
    });

    if (error) {
      console.error('Crop yield forecast query error:', error);
      throw error;
    }

    // Transform the data for the frontend
    const forecasts = data?.map(row => ({
      date: row._REF_DATE_,
      value: parseInt(row.sum || 0),
      trend: "stable"
    })) || [];

    return {
      overview: {
        total_crops_tracked: forecasts.length,
        average_yield_increase: forecasts.length > 1 ?
          ((forecasts[0].value - forecasts[1].value) / forecasts[1].value * 100).toFixed(1) : 0,
        forecast_accuracy: 89.3,
        last_updated: new Date().toISOString()
      },
      forecasts
    };
  } catch (error) {
    console.error('Error fetching crop yield data:', error);
    // Return fallback data on error
    return {
      overview: {
        total_crops_tracked: 0,
        average_yield_increase: 0,
        forecast_accuracy: 0,
        last_updated: new Date().toISOString(),
        error: "Unable to fetch data from database"
      },
      forecasts: []
    };
  }
};

// Helper function to fetch supply price index data
const getSupplyPriceIndexData = async () => {
  try {
    if (!supabase) {
      // Fallback data if no database connection
      return {
        overview: {
          current_index: 112.8,
          previous_index: 108.4,
          index_change: 4.4,
          trend: "increasing",
          last_updated: new Date().toISOString()
        },
        price_trends: [
          { date: "2024-01-26", index: 112.8 }
        ]
      };
    }

    // Execute the client's SQL query
    const { data, error } = await supabase.rpc('execute_sql', {
      query_text: `
        select
          "_Date_",
          ROUND(AVG("Price"), 0)
        from
          public.baltic_dry_index
        GROUP BY "_Date_"
        ORDER BY "_Date_" DESC
        LIMIT 6
      `
    });

    if (error) {
      console.error('Supply price index query error:', error);
      throw error;
    }

    // Transform the data for the frontend
    const priceTrends = data?.map(row => ({
      date: row._Date_,
      index: parseFloat(row.round || 0)
    })) || [];

    const currentIndex = priceTrends[0]?.index || 0;
    const previousIndex = priceTrends[1]?.index || 0;
    const indexChange = previousIndex > 0 ?
      ((currentIndex - previousIndex) / previousIndex * 100).toFixed(1) : 0;

    return {
      overview: {
        current_index: currentIndex,
        previous_index: previousIndex,
        index_change: parseFloat(indexChange),
        trend: indexChange > 0 ? "increasing" : indexChange < 0 ? "decreasing" : "stable",
        last_updated: new Date().toISOString()
      },
      price_trends: priceTrends
    };
  } catch (error) {
    console.error('Error fetching supply price index data:', error);
    // Return fallback data on error
    return {
      overview: {
        current_index: 0,
        previous_index: 0,
        index_change: 0,
        trend: "unknown",
        last_updated: new Date().toISOString(),
        error: "Unable to fetch data from database"
      },
      price_trends: []
    };
  }
};

// Legacy placeholder data structure (kept for reference)
const legacyCropYieldForecastData = {
  overview: {
    total_crops_tracked: 5,
    average_yield_increase: 12.5,
    forecast_accuracy: 89.3,
    last_updated: "2024-01-26T10:00:00Z"
  },
  forecasts: [
    {
      crop_type: "corn",
      current_yield: 180.5,
      forecasted_yield: 195.2,
      yield_change_percent: 8.1,
      confidence_level: 92,
      factors: [
        { factor: "weather", impact: "positive", weight: 0.35 },
        { factor: "soil_conditions", impact: "positive", weight: 0.25 },
        { factor: "market_demand", impact: "neutral", weight: 0.15 }
      ],
      harvest_window: {
        start_date: "2024-09-15",
        end_date: "2024-10-30"
      }
    },
    {
      crop_type: "soybeans",
      current_yield: 52.3,
      forecasted_yield: 48.7,
      yield_change_percent: -6.9,
      confidence_level: 87,
      factors: [
        { factor: "weather", impact: "negative", weight: 0.40 },
        { factor: "soil_conditions", impact: "neutral", weight: 0.20 },
        { factor: "pest_pressure", impact: "negative", weight: 0.25 }
      ],
      harvest_window: {
        start_date: "2024-09-01",
        end_date: "2024-10-15"
      }
    },
    {
      crop_type: "wheat",
      current_yield: 68.4,
      forecasted_yield: 72.1,
      yield_change_percent: 5.4,
      confidence_level: 90,
      factors: [
        { factor: "weather", impact: "positive", weight: 0.30 },
        { factor: "soil_conditions", impact: "positive", weight: 0.30 },
        { factor: "fertilizer_application", impact: "positive", weight: 0.20 }
      ],
      harvest_window: {
        start_date: "2024-07-01",
        end_date: "2024-08-15"
      }
    }
  ],
  historical_accuracy: [
    { year: 2021, accuracy: 85.2 },
    { year: 2022, accuracy: 87.8 },
    { year: 2023, accuracy: 89.3 },
    { year: 2024, accuracy: 91.1 }
  ]
};

// Placeholder data for supply price index
const supplyPriceIndexData = {
  overview: {
    current_index: 112.8,
    previous_index: 108.4,
    index_change: 4.4,
    trend: "increasing",
    last_updated: "2024-01-26T09:00:00Z"
  },
  categories: [
    {
      category: "fertilizers",
      current_price_index: 118.5,
      price_change_percent: 8.2,
      trend: "increasing",
      key_drivers: ["fuel_costs", "supply_chain", "demand_increase"],
      items: [
        {
          item_name: "Nitrogen Fertilizer",
          current_price: 875.50,
          price_change_percent: 12.3,
          unit: "per_ton",
          trend: "increasing"
        },
        {
          item_name: "Phosphate Fertilizer", 
          current_price: 692.30,
          price_change_percent: 5.7,
          unit: "per_ton",
          trend: "increasing"
        }
      ]
    },
    {
      category: "seeds",
      current_price_index: 104.2,
      price_change_percent: 2.1,
      trend: "stable",
      key_drivers: ["seasonal_demand", "weather_conditions"],
      items: [
        {
          item_name: "Corn Seeds",
          current_price: 324.75,
          price_change_percent: 1.8,
          unit: "per_bag",
          trend: "stable"
        },
        {
          item_name: "Soybean Seeds",
          current_price: 298.40,
          price_change_percent: 2.4,
          unit: "per_bag", 
          trend: "increasing"
        }
      ]
    },
    {
      category: "pesticides",
      current_price_index: 109.7,
      price_change_percent: 3.5,
      trend: "increasing",
      key_drivers: ["regulatory_changes", "raw_material_costs"],
      items: [
        {
          item_name: "Glyphosate",
          current_price: 145.20,
          price_change_percent: 4.2,
          unit: "per_gallon",
          trend: "increasing"
        },
        {
          item_name: "Insecticide Pro",
          current_price: 89.75,
          price_change_percent: 2.8,
          unit: "per_gallon",
          trend: "increasing"
        }
      ]
    }
  ],
  price_trends: [
    { date: "2024-01-01", index: 105.2 },
    { date: "2024-01-08", index: 106.8 },
    { date: "2024-01-15", index: 108.4 },
    { date: "2024-01-22", index: 110.1 },
    { date: "2024-01-26", index: 112.8 }
  ],
  regional_variations: [
    {
      region: "midwest",
      price_index: 114.2,
      variation_from_national: 1.4
    },
    {
      region: "southeast", 
      price_index: 111.5,
      variation_from_national: -1.3
    },
    {
      region: "west",
      price_index: 113.1,
      variation_from_national: 0.3
    }
  ]
};

// Crop yield forecast endpoint
router.get("/crop-yield-forecast", async (req, res) => {
  try {
    const data = await getCropYieldForecastData();
    res.json({
      success: true,
      data: data,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Crop yield forecast API error:', error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch crop yield forecast data",
      timestamp: new Date().toISOString()
    });
  }
});

// Supply price index endpoint
router.get("/supply-price-index", async (req, res) => {
  try {
    const data = await getSupplyPriceIndexData();
    res.json({
      success: true,
      data: data,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Supply price index API error:', error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch supply price index data",
      timestamp: new Date().toISOString()
    });
  }
});

// Individual crop forecast endpoint
router.get("/crop-yield-forecast/:cropType", (req, res) => {
  const { cropType } = req.params;
  const cropForecast = cropYieldForecastData.forecasts.find(
    forecast => forecast.crop_type === cropType.toLowerCase()
  );
  
  if (!cropForecast) {
    return res.status(404).json({
      success: false,
      error: "Crop type not found"
    });
  }
  
  res.json({
    success: true,
    data: cropForecast,
    timestamp: new Date().toISOString()
  });
});

// Price index by category endpoint
router.get("/supply-price-index/:category", (req, res) => {
  const { category } = req.params;
  const categoryData = supplyPriceIndexData.categories.find(
    cat => cat.category === category.toLowerCase()
  );
  
  if (!categoryData) {
    return res.status(404).json({
      success: false,
      error: "Category not found"
    });
  }
  
  res.json({
    success: true,
    data: categoryData,
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
