"use client"

import { useState } from "react"
import { Header } from "@/components/header"
import { BottomNav } from "@/components/bottom-nav"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Calendar, Clock, MapPin, Users } from "lucide-react"

export default function EventsPage() {
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth())
  const [selectedYear] = useState(new Date().getFullYear())

  // Mock events data
  const events = [
    {
      id: 1,
      title: "Community BBQ",
      date: "2025-11-15",
      time: "2:00 PM - 5:00 PM",
      location: "Building A Courtyard",
      attendees: 24,
      description: "Join us for a community BBQ with food, games, and music!",
    },
    {
      id: 2,
      title: "Pool Party",
      date: "2025-11-22",
      time: "12:00 PM - 4:00 PM",
      location: "Main Pool Area",
      attendees: 18,
      description: "Summer pool party for all residents and their families.",
    },
    {
      id: 3,
      title: "Maintenance Workshop",
      date: "2025-11-28",
      time: "10:00 AM - 12:00 PM",
      location: "Community Center",
      attendees: 12,
      description: "Learn basic home maintenance tips from our expert team.",
    },
    {
      id: 4,
      title: "Holiday Decorating Contest",
      date: "2025-12-10",
      time: "All Day",
      location: "All Buildings",
      attendees: 35,
      description: "Show off your holiday spirit! Prizes for best decorated units.",
    },
  ]

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ]

  // Simple calendar grid
  const getDaysInMonth = (month: number, year: number) => {
    return new Date(year, month + 1, 0).getDate()
  }

  const getFirstDayOfMonth = (month: number, year: number) => {
    return new Date(year, month, 1).getDay()
  }

  const daysInMonth = getDaysInMonth(selectedMonth, selectedYear)
  const firstDay = getFirstDayOfMonth(selectedMonth, selectedYear)
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1)
  const emptyDays = Array.from({ length: firstDay }, (_, i) => i)

  // Get events for selected month
  const monthEvents = events.filter((event) => {
    const eventDate = new Date(event.date)
    return eventDate.getMonth() === selectedMonth && eventDate.getFullYear() === selectedYear
  })

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header title="EVENTS CALENDAR" />

      <main className="max-w-2xl mx-auto p-4 space-y-6 mt-6">
        {/* Month Selector */}
        <div className="flex items-center justify-between px-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelectedMonth((prev) => (prev === 0 ? 11 : prev - 1))}
            className="text-sm"
          >
            ← Prev
          </Button>
          <h2 className="text-lg font-semibold">
            {monthNames[selectedMonth]} {selectedYear}
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelectedMonth((prev) => (prev === 11 ? 0 : prev + 1))}
            className="text-sm"
          >
            Next →
          </Button>
        </div>

        {/* Calendar Grid */}
        <Card className="bg-card border-border p-4 rounded-2xl">
          <div className="grid grid-cols-7 gap-2 mb-2">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div key={day} className="text-center text-xs font-medium text-muted-foreground py-2">
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-2">
            {emptyDays.map((_, index) => (
              <div key={`empty-${index}`} className="aspect-square" />
            ))}
            {days.map((day) => {
              const hasEvent = monthEvents.some((event) => {
                const eventDate = new Date(event.date)
                return eventDate.getDate() === day
              })
              const isToday = day === new Date().getDate() && selectedMonth === new Date().getMonth()

              return (
                <div
                  key={day}
                  className={`aspect-square flex items-center justify-center rounded-lg text-sm ${
                    isToday ? "bg-primary text-primary-foreground font-semibold" : ""
                  } ${hasEvent && !isToday ? "bg-accent font-medium" : ""}`}
                >
                  {day}
                </div>
              )
            })}
          </div>
        </Card>

        {/* Upcoming Events */}
        <div className="space-y-3">
          <h3 className="text-xs uppercase tracking-wider text-muted-foreground px-2">Upcoming Events</h3>

          {monthEvents.length === 0 ? (
            <Card className="bg-card border-border p-8 rounded-2xl text-center">
              <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-sm text-muted-foreground">No events scheduled for this month</p>
            </Card>
          ) : (
            <div className="space-y-3">
              {monthEvents.map((event) => (
                <Card key={event.id} className="bg-card border-border p-4 rounded-2xl space-y-3">
                  <div>
                    <h4 className="font-semibold text-base mb-1">{event.title}</h4>
                    <p className="text-sm text-muted-foreground">{event.description}</p>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(event.date).toLocaleDateString("en-US", { dateStyle: "long" })}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      <span>{event.time}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="w-4 h-4" />
                      <span>{event.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Users className="w-4 h-4" />
                      <span>{event.attendees} attending</span>
                    </div>
                  </div>

                  <Button className="w-full h-10 bg-primary hover:bg-primary/90 text-primary-foreground uppercase tracking-wider rounded-xl">
                    RSVP
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>

      <BottomNav />
    </div>
  )
}
