# ============================================================
# SakhiLink AI Services — Module 8
# FastAPI microservices for intelligent analytics
# ============================================================

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import uvicorn
import random
import math
from datetime import datetime, timedelta

app = FastAPI(
    title="SakhiLink AI Services",
    description="Practical AI analytics for PANS Foundation artisan platform",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ============================================================
# MODELS
# ============================================================

class OrderInput(BaseModel):
    cluster_id: str
    craft_type: str
    artisan_count: int
    historical_completion_days: Optional[List[int]] = []


class DemandInput(BaseModel):
    cluster_id: str
    craft_type: str
    season: str  # "summer" | "winter" | "festival" | "regular"
    recent_orders: List[int]  # last 6 months order counts


class CapacityInput(BaseModel):
    cluster_id: str
    active_artisans: int
    avg_hours_per_order: float
    current_orders: int


class AnomalyInput(BaseModel):
    order_id: str
    wage_amounts: List[float]
    historical_avg: float


# ============================================================
# ENDPOINTS
# ============================================================

@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "SakhiLink AI Services",
        "timestamp": datetime.utcnow().isoformat(),
    }


@app.post("/api/ai/delivery-prediction")
def predict_delivery_delay(data: OrderInput):
    """
    Predict delivery delay risk based on cluster performance and artisan workload.
    Returns probability and estimated completion days.
    """
    base_days = 7

    # Factor: historical completion time
    if data.historical_completion_days:
        avg_historical = sum(data.historical_completion_days) / len(data.historical_completion_days)
        base_days = avg_historical

    # Factor: artisan count (more artisans = faster)
    if data.artisan_count > 1:
        efficiency_factor = 1 - (0.15 * (data.artisan_count - 1))
        base_days *= max(0.5, efficiency_factor)

    # Factor: craft complexity
    craft_complexity = {
        "EMBROIDERY": 1.2,
        "WEAVING": 1.5,
        "POTTERY": 1.3,
        "BLOCK_PRINTING": 1.0,
        "JEWELRY": 1.4,
    }
    complexity = craft_complexity.get(data.craft_type, 1.1)
    estimated_days = round(base_days * complexity)

    # Delay risk probability (0-1)
    delay_probability = min(0.9, max(0.05, (estimated_days - 7) / 20))

    return {
        "estimated_days": estimated_days,
        "delay_risk": round(delay_probability, 2),
        "risk_level": "high" if delay_probability > 0.6 else "medium" if delay_probability > 0.3 else "low",
        "recommendation": (
            "Consider adding another artisan to meet deadline"
            if delay_probability > 0.5
            else "Expected to complete on time"
        ),
        "confidence": 0.78,
    }


@app.post("/api/ai/demand-forecast")
def forecast_demand(data: DemandInput):
    """
    Forecast next-month demand for a cluster's craft type.
    Uses seasonal trends and recent order history.
    """
    if not data.recent_orders:
        raise HTTPException(status_code=400, detail="Recent orders data required")

    avg_orders = sum(data.recent_orders) / len(data.recent_orders)

    # Seasonal multipliers
    seasonal_multiplier = {
        "festival": 2.1,   # Diwali, Navratri, Puja seasons
        "winter": 1.4,     # Gift-giving season
        "summer": 0.8,     # Slower period
        "regular": 1.0,
    }.get(data.season, 1.0)

    # Simple trend (last 3 months vs previous 3)
    if len(data.recent_orders) >= 6:
        recent_3 = sum(data.recent_orders[-3:]) / 3
        prev_3 = sum(data.recent_orders[:3]) / 3
        trend = recent_3 / max(prev_3, 1)
    else:
        trend = 1.0

    forecast = round(avg_orders * seasonal_multiplier * trend)
    confidence_interval = round(forecast * 0.2)

    return {
        "forecast_orders": forecast,
        "confidence_interval": f"+/- {confidence_interval}",
        "seasonal_factor": seasonal_multiplier,
        "trend_factor": round(trend, 2),
        "low_estimate": max(0, forecast - confidence_interval),
        "high_estimate": forecast + confidence_interval,
        "recommendation": (
            f"Prepare {max(5, round(forecast * 1.1))} units of raw materials"
        ),
        "season": data.season,
        "confidence": 0.72,
    }


@app.post("/api/ai/capacity-forecast")
def forecast_capacity(data: CapacityInput):
    """
    Forecast production capacity for a cluster.
    """
    hours_per_day = 6  # avg working hours
    daily_capacity = data.active_artisans * hours_per_day
    orders_per_day = daily_capacity / max(data.avg_hours_per_order, 1)

    monthly_capacity = round(orders_per_day * 22)  # 22 working days
    current_utilization = min(100, round((data.current_orders / max(monthly_capacity, 1)) * 100))

    remaining_capacity = max(0, monthly_capacity - data.current_orders)

    return {
        "monthly_capacity": monthly_capacity,
        "current_orders": data.current_orders,
        "remaining_capacity": remaining_capacity,
        "utilization_percent": current_utilization,
        "status": (
            "overloaded" if current_utilization >= 90
            else "high" if current_utilization >= 70
            else "healthy" if current_utilization >= 40
            else "underutilized"
        ),
        "recommendation": (
            "Cluster is near capacity — consider onboarding new artisans or redistributing orders"
            if current_utilization >= 80
            else "Cluster has healthy capacity — can accept new orders"
        ),
    }


@app.post("/api/ai/anomaly-detection")
def detect_wage_anomaly(data: AnomalyInput):
    """
    Detect anomalies in wage payments to protect artisans from exploitation.
    """
    if not data.wage_amounts:
        raise HTTPException(status_code=400, detail="Wage amounts required")

    avg_wage = sum(data.wage_amounts) / len(data.wage_amounts)
    variance = sum((w - avg_wage) ** 2 for w in data.wage_amounts) / len(data.wage_amounts)
    std_dev = math.sqrt(variance)

    # Anomaly: any wage below 50% of historical average
    anomalies = []
    for i, wage in enumerate(data.wage_amounts):
        if wage < data.historical_avg * 0.5:
            anomalies.append({
                "index": i,
                "wage": wage,
                "expected_min": round(data.historical_avg * 0.7),
                "deviation": round((data.historical_avg - wage) / data.historical_avg * 100),
                "severity": "critical",
            })
        elif wage < data.historical_avg * 0.7:
            anomalies.append({
                "index": i,
                "wage": wage,
                "expected_min": round(data.historical_avg * 0.7),
                "deviation": round((data.historical_avg - wage) / data.historical_avg * 100),
                "severity": "warning",
            })

    return {
        "order_id": data.order_id,
        "anomalies_detected": len(anomalies) > 0,
        "anomaly_count": len(anomalies),
        "anomalies": anomalies,
        "avg_wage_this_order": round(avg_wage),
        "historical_avg": data.historical_avg,
        "std_deviation": round(std_dev, 2),
        "action_required": len([a for a in anomalies if a["severity"] == "critical"]) > 0,
    }


@app.get("/api/ai/cluster-insights/{cluster_id}")
def get_cluster_insights(cluster_id: str):
    """
    Comprehensive AI-driven insights for a village cluster.
    """
    # In production: pull real data from database
    return {
        "cluster_id": cluster_id,
        "generated_at": datetime.utcnow().isoformat(),
        "insights": [
            {
                "type": "performance",
                "title": "Quality Trending Up",
                "body": "Average quality rating improved from 4.3 to 4.7 over the last 3 months.",
                "impact": "positive",
                "confidence": 0.89,
            },
            {
                "type": "demand",
                "title": "Festival Season Demand Surge Expected",
                "body": "Based on 3-year historical patterns, expect 2.1x demand in October.",
                "impact": "opportunity",
                "confidence": 0.82,
            },
            {
                "type": "capacity",
                "title": "Onboarding Opportunity",
                "body": "Current utilization at 68%. Cluster can absorb 20% more orders without quality risk.",
                "impact": "neutral",
                "confidence": 0.75,
            },
        ],
    }


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
