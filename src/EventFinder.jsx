import React, { useState, useEffect } from "react";
import "./EventFinder.css";

export default function EventFinder() {
  const [events, setEvents] = useState([]);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    date: "",
    time: "",
    location: "",
    capacity: 1,
    deadline: "",
    image: null,
  });

  // Load events from localStorage
  useEffect(() => {
    const storedEvents = JSON.parse(localStorage.getItem("events") || "[]");
    setEvents(storedEvents);
  }, []);

  // Save events to localStorage
  useEffect(() => {
    localStorage.setItem("events", JSON.stringify(events));
  }, [events]);

  // Countdown refresh every second
  useEffect(() => {
    const interval = setInterval(() => setEvents((prev) => [...prev]), 1000);
    return () => clearInterval(interval);
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const eventDate = new Date(`${formData.date}T${formData.time}`);
    const deadlineDate = new Date(formData.deadline);
    const now = new Date();

    if (deadlineDate <= now) {
      alert("Deadline must be in the future!");
      return;
    }
    if (deadlineDate >= eventDate) {
      alert("Deadline must be before the event start date");
      return;
    }

    const newEvent = {
      name: formData.name,
      description: formData.description,
      date: formData.date,
      time: formData.time,
      location: formData.location,
      capacity: parseInt(formData.capacity),
      deadline: formData.deadline,
      participants: editingIndex !== null ? events[editingIndex].participants : 0,
      joined: editingIndex !== null ? events[editingIndex].joined : false,
      createdOn: new Date().toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      image: formData.image
        ? URL.createObjectURL(formData.image)
        : "/assets/image2.png", // default image from public folder
    };

    if (editingIndex !== null) {
      const updatedEvents = [...events];
      updatedEvents[editingIndex] = newEvent;
      setEvents(updatedEvents);
      setEditingIndex(null);
    } else {
      setEvents([newEvent, ...events]);
    }

    setFormData({
      name: "",
      description: "",
      date: "",
      time: "",
      location: "",
      capacity: 1,
      deadline: "",
      image: null,
    });
    setModalOpen(false);
  };

  const handleDelete = (index) => {
    if (window.confirm("Are you sure you want to delete this event?")) {
      const newEvents = [...events];
      newEvents.splice(index, 1);
      setEvents(newEvents);
    }
  };

  const handleJoin = (index) => {
    const updatedEvents = [...events];
    const ev = updatedEvents[index];

    if (!ev.joined) {
    if (ev.participants < ev.capacity) {
      ev.participants += 1;
      ev.joined = true;
    } else {
      alert("This event is full!");
      return;
    }
  } else {
    ev.participants -= 1;
    ev.joined = false;
  }
    setEvents(updatedEvents);
  };

  const handleEdit = (index) => {
    const ev = events[index];
    setFormData({
      name: ev.name,
      description: ev.description,
      date: ev.date,
      time: ev.time,
      location: ev.location,
      capacity: ev.capacity,
      deadline: ev.deadline,
      image: null,
    });
    setEditingIndex(index);
    setModalOpen(true);
  };

  const filteredEvents = events.filter(
    (ev) =>
      ev.name.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      ev.description.toLowerCase().includes(searchKeyword.toLowerCase())
  );

  const getCountdown = (ev) => {
    const eventDate = new Date(`${ev.date}T${ev.time}`);
    const now = new Date();
    const diff = eventDate - now;
    if (diff <= 0) return "Event has started!";
    let seconds = Math.floor(diff / 1000);
    let minutes = Math.floor(seconds / 60);
    let hours = Math.floor(minutes / 60);
    let days = Math.floor(hours / 24);
    let months = Math.floor(days / 30.44);
    let years = Math.floor(months / 12);

    months %= 12;
    days = Math.floor(days % 30.44);
    hours %= 24;
    minutes %= 60;
    seconds %= 60;

    return `Event Starts In: ${years} Years ${months} Months ${days} Days ${hours} Hours ${minutes} Minutes ${seconds} Seconds`;
  };

  return (
    <div className="eventfinder-page">
      {/* Background */}
      <img src="/assets/image3.png" alt="Background" className="background-corner" />

      {/* Navbar */}
      <nav className="navbar">
        <ul className="nav-links">
          <li><a href="/">Home</a></li>
          <li><a href="/contact">Contact Us</a></li>
          <li><a href="/qa">Q/A</a></li>
          <li><a href="/aboutUs">About Us</a></li>
        </ul>
      </nav>

      {/* Header */}
      <header className="header">
        <h1 className="title">Welcome to Event Finder</h1>
      </header>

      {/* Search & Create */}
      <div className="left-panel">
        <div className="search-wrapper">
          <label htmlFor="event-search"><strong>Search Events:</strong></label>
          <input
            id="event-search"
            type="text"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            placeholder="Search Events"
          />
        </div>
        <button onClick={() => setModalOpen(true)}>Create A New Event!</button>
      </div>

      {/* Events */}
      <h2>Upcoming Events</h2>
      <div id="events">
        {filteredEvents.length ? (
          filteredEvents.map((ev, index) => (
            <div key={index} className="event-card">
              <img src={ev.image} alt="Event" style={{ width: "100%", maxHeight: "200px", objectFit: "cover" }} />
              <p><strong>Name:</strong> {ev.name}</p>
              <p><strong>Description:</strong> {ev.description}</p>
              <p><strong>Date:</strong> {ev.date}</p>
              <p><strong>Time:</strong> {ev.time}</p>
              <p><strong>Location:</strong> {ev.location}</p>
              <p><strong>Participants:</strong> {ev.participants}/{ev.capacity}</p>
              <p><strong>Deadline:</strong> {ev.deadline}</p>
              <p className="countdown">{getCountdown(ev)}</p>
              <p><strong>Created On:</strong> {ev.createdOn}</p>

              <div className="event-actions">
                <button onClick={() => handleEdit(index)}>Update</button>
                <button onClick={() => handleDelete(index)}>Delete</button>
                <button onClick={() => handleJoin(index)}>
                  {ev.joined ? "Leave Event" : "Participate"}
                </button>
              </div>
            </div>
          ))
        ) : (
          <p>No events found.</p>
        )}
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="event-modal" onClick={() => setModalOpen(false)}>
          <div className="event-modal-content" onClick={(e) => e.stopPropagation()}>
            <span className="close-btn" onClick={() => setModalOpen(false)}>&times;</span>
            <h2>{editingIndex !== null ? "Update Event" : "Create Event"}</h2>
            <form onSubmit={handleSubmit}>
              <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Name" required />
              <input type="text" name="description" value={formData.description} onChange={handleChange} placeholder="Description" required />
              <label><strong>Date Of Event:</strong>
              <input type="date" name="date" value={formData.date} onChange={handleChange} required /></label>
              <label><strong>Time of Event:</strong>
              <input type="time" name="time" value={formData.time} onChange={handleChange} required /></label>
              <select name="location" value={formData.location} onChange={handleChange} required>
                <option value="">Select a London borough</option>
                <option value="Barking and Dagenham">Barking and Dagenham</option>
                <option value="Barnet">Barnet</option>
                <option value="Bexley">Bexley</option>
                <option value="Brent">Brent</option>
                <option value="Bromley">Bromley</option>
                <option value="Camden">Camden</option>
                <option value="Croydon">Croydon</option>
                <option value="Ealing">Ealing</option>
                <option value="Enfield">Enfield</option>
                <option value="Greenwich">Greenwich</option>
                <option value="Hackney">Hackney</option>
                <option value="Hammersmith and Fulham">Hammersmith and Fulham</option>
                <option value="Haringey">Haringey</option>
                <option value="Harrow">Harrow</option>
                <option value="Havering">Havering</option>
                <option value="Hillingdon">Hillingdon</option>
                <option value="Hounslow">Hounslow</option>
                <option value="Islington">Islington</option>
                <option value="Kensington and Chelsea">Kensington and Chelsea</option>
                <option value="Kingston upon Thames">Kingston upon Thames</option>
                <option value="Lambeth">Lambeth</option>
                <option value="Lewisham">Lewisham</option>
                <option value="Merton">Merton</option>
                <option value="Newham">Newham</option>
                <option value="Redbridge">Redbridge</option>
                <option value="Richmond upon Thames">Richmond upon Thames</option>
                <option value="Southwark">Southwark</option>
                <option value="Sutton">Sutton</option>
                <option value="Tower Hamlets">Tower Hamlets</option>
                <option value="Waltham Forest">Waltham Forest</option>
                <option value="Wandsworth">Wandsworth</option>
                <option value="Westminster">Westminster</option>
                <option value="City of London">City of London</option>
              </select>
              <label><strong>Participants:</strong>
              <input type="number" name="capacity" value={formData.capacity} onChange={handleChange} min="1" required /></label>
              <label><strong>Deadline:</strong>
              <input type="date" name="deadline" value={formData.deadline} onChange={handleChange} required /></label>
              <input type="file" name="image" onChange={handleChange} />
              <button type="submit">{editingIndex !== null ? "Update" : "Add"}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
