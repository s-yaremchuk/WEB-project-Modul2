import { useEffect, useState } from 'react';
import { useBooking } from '../context/BookingContext';
import BookingService from '../services/BookingService';
import styles from './SeatMap.module.css';

function SeatMap() {
  const { selectedTrain, selectedWagon, selectedSeats, toggleSeat } = useBooking();
  const [bookedSeats, setBookedSeats] = useState([]);

  useEffect(() => {
    if (selectedTrain && selectedWagon) {
      const booked = BookingService.getBookedSeats(selectedTrain.id, selectedWagon.id);
      setBookedSeats(booked);
    }
  }, [selectedTrain, selectedWagon, selectedSeats]);

  if (!selectedTrain || !selectedWagon) {
    return (
      <div className={styles.placeholder}>
        <p>Будь ласка, оберіть вагон, щоб побачити схему місць</p>
      </div>
    );
  }

  const { type } = selectedWagon;

  const renderCompartmentSeats = (compIndex) => {
    const base = compIndex * 4;
    const compSeats = [
      { num: base + 1, type: 'Н' },
      { num: base + 2, type: 'В' },
      { num: base + 3, type: 'Н' },
      { num: base + 4, type: 'В' }
    ];

    return (
      <div key={compIndex} className={styles.compartment}>
        <div className={styles.compartmentNumber}>{compIndex + 1}</div>
        <div className={styles.compartmentSeatsGrid}>
          {compSeats.map((seat) => renderSeat(seat.num, seat.type))}
        </div>
      </div>
    );
  };

  const renderSVSeats = (compIndex) => {
    const base = compIndex * 2;
    const compSeats = [
      { num: base + 1, type: 'Н' },
      { num: base + 2, type: 'Н' }
    ];

    return (
      <div key={compIndex} className={styles.compartment}>
        <div className={styles.compartmentNumber}>{compIndex + 1}</div>
        <div className={styles.compartmentSeatsGridSV}>
          {compSeats.map((seat) => renderSeat(seat.num, seat.type))}
        </div>
      </div>
    );
  };

  const renderPlackartLayout = () => {
    const sections = [];
    for (let i = 0; i < 9; i++) {
      const base = i * 4;
      const compSeats = [
        { num: base + 1, type: 'Н' },
        { num: base + 2, type: 'В' },
        { num: base + 3, type: 'Н' },
        { num: base + 4, type: 'В' }
      ];
      
      const sideLower = 54 - (i * 2 + 1);
      const sideUpper = 54 - (i * 2);
      const sideSeats = [
        { num: sideLower, type: 'Н' },
        { num: sideUpper, type: 'В' }
      ];

      sections.push(
        <div key={i} className={styles.plackartSection}>
          <div className={styles.compartment}>
            <div className={styles.compartmentNumber}>{i + 1}</div>
            <div className={styles.compartmentSeatsGrid}>
              {compSeats.map((seat) => renderSeat(seat.num, seat.type))}
            </div>
          </div>
          <div className={styles.corridorSpace}></div>
          <div className={styles.sideCompartment}>
            <div className={styles.sideSeatsGrid}>
              {sideSeats.map((seat) => renderSeat(seat.num, seat.type))}
            </div>
          </div>
        </div>
      );
    }
    return <div className={styles.wagonBodyPlackart}>{sections}</div>;
  };

  const renderSeat = (num, typeLabel) => {
    const isBooked = bookedSeats.includes(num);
    const isSelected = selectedSeats.includes(num);

    let seatClass = styles.free;
    if (isBooked) {
      seatClass = styles.booked;
    } else if (isSelected) {
      seatClass = styles.selected;
    }

    const typeFull = typeLabel === 'Н' ? 'нижнє' : 'верхнє';

    return (
      <button
        key={num}
        className={`${styles.seat} ${seatClass}`}
        disabled={isBooked}
        onClick={() => toggleSeat(num)}
        type="button"
        title={isBooked ? `Місце ${num} (${typeFull}) заброньовано` : isSelected ? `Місце ${num} (${typeFull}) обрано вами` : `Місце ${num} (${typeFull}) вільне`}
      >
        <span className={styles.seatNum}>{num}</span>
        <span className={styles.seatType}>{typeLabel}</span>
      </button>
    );
  };

  const renderWagonBody = () => {
    if (type === 'Плацкарт') {
      return renderPlackartLayout();
    }

    const numComp = 9;
    const comps = [];
    for (let i = 0; i < numComp; i++) {
      if (type === 'СВ') {
        comps.push(renderSVSeats(i));
      } else {
        comps.push(renderCompartmentSeats(i));
      }
    }
    return <div className={styles.wagonBodyCompartment}>{comps}</div>;
  };

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Схема місць — Вагон №{selectedWagon.number} ({type})</h3>
      
      <div className={styles.legend}>
        <div className={styles.legendItem}>
          <span className={`${styles.legendColor} ${styles.free}`}></span>
          <span>Вільне</span>
        </div>
        <div className={styles.legendItem}>
          <span className={`${styles.legendColor} ${styles.selected}`}></span>
          <span>Обране</span>
        </div>
        <div className={styles.legendItem}>
          <span className={`${styles.legendColor} ${styles.booked}`}></span>
          <span>Зайняте</span>
        </div>
      </div>

      <div className={styles.wagonScrollWrapper}>
        <div className={styles.wagonContainer}>
          <div className={styles.conductorCabin}>
            <span className={styles.cabinText}>Провідник</span>
          </div>

          {renderWagonBody()}

          <div className={styles.restroom}>
            <span className={styles.restroomText}>WC</span>
          </div>
        </div>
      </div>

      {selectedSeats.length > 0 && (
        <div className={styles.summaryInfo}>
          <span>Обрано місць: <strong>{selectedSeats.join(', ')}</strong></span>
          <span>на суму: <strong>₴ {selectedSeats.length * selectedWagon.price}</strong></span>
        </div>
      )}
    </div>
  );
}

export default SeatMap;
