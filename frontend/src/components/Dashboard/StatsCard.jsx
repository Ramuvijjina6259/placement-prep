import React from 'react'

/**
 * A statistics display card for the dashboard.
 *
 * Props:
 *   title: string
 *   value: string | number
 *   subtitle: string
 *   icon: ReactNode
 *   color: 'blue' | 'green' | 'yellow' | 'red' | 'purple'
 *   trend: { value: string, positive: boolean } (optional)
 */
export default function StatsCard({ title, value, subtitle, icon, color = 'blue', trend }) {
  return (
    <div className="stat-card animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div className={`stat-card-icon-container ${color}`}>
          {icon}
        </div>
        {trend && (
          <span className={`stat-card-trend-badge ${trend.positive ? 'positive' : 'negative'}`}>
            {trend.positive ? '↑' : '↓'} {trend.value}
          </span>
        )}
      </div>

      <div className="stat-card-metrics-wrapper">
        <div className="stat-card-value">{value}</div>
        <div className="stat-card-title">{title}</div>
        {subtitle && <div className="stat-card-subtitle">{subtitle}</div>}
      </div>
    </div>
  )
}
