import React, { useState, useEffect } from 'react';
import { Car, Plus, Edit, Trash2, Calendar, Gauge, Droplets, AlertTriangle } from 'lucide-react';

const CarMaintenanceApp = () => {
  const [cars, setCars] = useState([]);
  const [selectedCar, setSelectedCar] = useState(null);
  const [showAddCar, setShowAddCar] = useState(false);
  const [showAddRecord, setShowAddRecord] = useState(false);
  const [editingCar, setEditingCar] = useState(null);

  // Initialize with sample data if no data exists
  useEffect(() => {
    if (cars.length === 0) {
      const sampleCars = [
        {
          id: 1,
          make: 'Toyota',
          model: 'Camry',
          year: 2018,
          currentMileage: 85000,
          oilChangeInterval: 5000,
          oilChangeIntervalDays: 180,
          records: [
            {
              id: 1,
              date: '2024-01-15',
              mileage: 80000,
              oilType: 'Full Synthetic',
              notes: 'Regular maintenance'
            }
          ]
        }
      ];
      setCars(sampleCars);
      setSelectedCar(1);
    }
  }, [cars.length]);

  const addCar = (carData) => {
    const newCar = {
      id: Date.now(),
      ...carData,
      records: []
    };
    setCars([...cars, newCar]);
    setSelectedCar(newCar.id);
    setShowAddCar(false);
  };

  const updateCar = (carId, carData) => {
    setCars(cars.map(car => 
      car.id === carId ? { ...car, ...carData } : car
    ));
    setEditingCar(null);
  };

  const deleteCar = (carId) => {
    const newCars = cars.filter(car => car.id !== carId);
    setCars(newCars);
    if (selectedCar === carId) {
      setSelectedCar(newCars.length > 0 ? newCars[0].id : null);
    }
  };

  const addMaintenanceRecord = (recordData) => {
    setCars(cars.map(car => 
      car.id === selectedCar 
        ? { ...car, records: [...car.records, { id: Date.now(), ...recordData }] }
        : car
    ));
    setShowAddRecord(false);
  };

  const deleteRecord = (recordId) => {
    setCars(cars.map(car => 
      car.id === selectedCar 
        ? { ...car, records: car.records.filter(record => record.id !== recordId) }
        : car
    ));
  };

  const getCurrentCar = () => cars.find(car => car.id === selectedCar);

  const getMaintenanceDue = (car) => {
    if (!car.records.length) return null;
    
    const lastRecord = car.records.sort((a, b) => new Date(b.date) - new Date(a.date))[0];
    const milesSinceLastChange = car.currentMileage - lastRecord.mileage;
    const daysSinceLastChange = Math.floor((new Date() - new Date(lastRecord.date)) / (1000 * 60 * 60 * 24));
    
    return {
      milesDue: Math.max(0, car.oilChangeInterval - milesSinceLastChange),
      daysDue: Math.max(0, car.oilChangeIntervalDays - daysSinceLastChange),
      isOverdue: milesSinceLastChange >= car.oilChangeInterval || daysSinceLastChange >= car.oilChangeIntervalDays
    };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center items-center mb-4">
            <Car className="w-12 h-12 text-blue-600 mr-3" />
            <h1 className="text-4xl font-bold text-gray-800">Car Maintenance Tracker</h1>
          </div>
          <p className="text-gray-600">Keep track of your vehicle's oil changes and mileage</p>
        </div>

        {/* Car Selection */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-semibold text-gray-800">Your Vehicles</h2>
            <button
              onClick={() => setShowAddCar(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Vehicle
            </button>
          </div>
          
          {cars.length === 0 ? (
            <div className="text-center py-8">
              <Car className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No vehicles added yet. Add your first vehicle to get started!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {cars.map(car => {
                const maintenance = getMaintenanceDue(car);
                return (
                  <div
                    key={car.id}
                    className={`border-2 rounded-lg p-4 cursor-pointer transition-all ${
                      selectedCar === car.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedCar(car.id)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-semibold text-lg">{car.make} {car.model}</h3>
                      <div className="flex space-x-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingCar(car);
                          }}
                          className="text-gray-500 hover:text-blue-600"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteCar(car.id);
                          }}
                          className="text-gray-500 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-gray-600 text-sm mb-2">{car.year} • {car.currentMileage.toLocaleString()} miles</p>
                    {maintenance && (
                      <div className={`text-xs px-2 py-1 rounded ${
                        maintenance.isOverdue
                          ? 'bg-red-100 text-red-800'
                          : maintenance.milesDue < 1000 || maintenance.daysDue < 30
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {maintenance.isOverdue
                          ? 'Maintenance Overdue!'
                          : `Next service: ${maintenance.milesDue} miles or ${maintenance.daysDue} days`
                        }
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Current Car Details */}
        {selectedCar && getCurrentCar() && (
          <div className="bg-white rounded-lg shadow-md p-6 mb-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-semibold text-gray-800">
                {getCurrentCar().make} {getCurrentCar().model} ({getCurrentCar().year})
              </h2>
              <button
                onClick={() => setShowAddRecord(true)}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center transition-colors"
              >
                <Droplets className="w-4 h-4 mr-2" />
                Add Oil Change
              </button>
            </div>

            {/* Maintenance Status */}
            {(() => {
              const maintenance = getMaintenanceDue(getCurrentCar());
              if (!maintenance) {
                return (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                    <div className="flex items-center">
                      <AlertTriangle className="w-5 h-5 text-yellow-600 mr-3" />
                      <p className="text-yellow-800">No oil change records found. Add your first oil change record!</p>
                    </div>
                  </div>
                );
              }

              return (
                <div className={`rounded-lg p-4 mb-6 ${
                  maintenance.isOverdue
                    ? 'bg-red-50 border border-red-200'
                    : maintenance.milesDue < 1000 || maintenance.daysDue < 30
                    ? 'bg-yellow-50 border border-yellow-200'
                    : 'bg-green-50 border border-green-200'
                }`}>
                  <div className="flex items-center mb-2">
                    <Gauge className="w-5 h-5 mr-3" />
                    <h3 className="font-semibold">Maintenance Status</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Miles until next service:</p>
                      <p className={`text-lg font-semibold ${
                        maintenance.isOverdue ? 'text-red-600' : 
                        maintenance.milesDue < 1000 ? 'text-yellow-600' : 'text-green-600'
                      }`}>
                        {maintenance.isOverdue ? 'Overdue' : `${maintenance.milesDue} miles`}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Days until next service:</p>
                      <p className={`text-lg font-semibold ${
                        maintenance.isOverdue ? 'text-red-600' : 
                        maintenance.daysDue < 30 ? 'text-yellow-600' : 'text-green-600'
                      }`}>
                        {maintenance.isOverdue ? 'Overdue' : `${maintenance.daysDue} days`}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Oil Change Records */}
            <h3 className="text-xl font-semibold mb-4">Oil Change History</h3>
            {getCurrentCar().records.length === 0 ? (
              <div className="text-center py-8">
                <Droplets className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No oil change records yet. Add your first record!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {getCurrentCar().records
                  .sort((a, b) => new Date(b.date) - new Date(a.date))
                  .map(record => (
                    <div key={record.id} className="border rounded-lg p-4 flex justify-between items-center">
                      <div className="flex-1">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <p className="text-sm text-gray-600">Date</p>
                            <p className="font-semibold">{new Date(record.date).toLocaleDateString()}</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Mileage</p>
                            <p className="font-semibold">{record.mileage.toLocaleString()} miles</p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Oil Type</p>
                            <p className="font-semibold">{record.oilType}</p>
                          </div>
                        </div>
                        {record.notes && (
                          <div className="mt-2">
                            <p className="text-sm text-gray-600">Notes</p>
                            <p className="text-sm">{record.notes}</p>
                          </div>
                        )}
                      </div>
                      <button
                        onClick={() => deleteRecord(record.id)}
                        className="text-gray-500 hover:text-red-600 ml-4"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add Car Modal */}
      {showAddCar && (
        <CarForm
          onSubmit={addCar}
          onCancel={() => setShowAddCar(false)}
          title="Add New Vehicle"
        />
      )}

      {/* Edit Car Modal */}
      {editingCar && (
        <CarForm
          car={editingCar}
          onSubmit={(data) => updateCar(editingCar.id, data)}
          onCancel={() => setEditingCar(null)}
          title="Edit Vehicle"
        />
      )}

      {/* Add Record Modal */}
      {showAddRecord && (
        <RecordForm
          onSubmit={addMaintenanceRecord}
          onCancel={() => setShowAddRecord(false)}
        />
      )}
    </div>
  );
};

const CarForm = ({ car, onSubmit, onCancel, title }) => {
  const [formData, setFormData] = useState({
    make: car?.make || '',
    model: car?.model || '',
    year: car?.year || '',
    currentMileage: car?.currentMileage || '',
    oilChangeInterval: car?.oilChangeInterval || 5000,
    oilChangeIntervalDays: car?.oilChangeIntervalDays || 180
  });

  const handleSubmit = () => {
    if (!formData.make || !formData.model || !formData.year || !formData.currentMileage) {
      alert('Please fill in all required fields');
      return;
    }
    onSubmit({
      ...formData,
      year: parseInt(formData.year),
      currentMileage: parseInt(formData.currentMileage),
      oilChangeInterval: parseInt(formData.oilChangeInterval),
      oilChangeIntervalDays: parseInt(formData.oilChangeIntervalDays)
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 className="text-xl font-semibold mb-4">{title}</h3>
        <div>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <input
              type="text"
              placeholder="Make"
              value={formData.make}
              onChange={(e) => setFormData({...formData, make: e.target.value})}
              className="border rounded-lg px-3 py-2"
            />
            <input
              type="text"
              placeholder="Model"
              value={formData.model}
              onChange={(e) => setFormData({...formData, model: e.target.value})}
              className="border rounded-lg px-3 py-2"
            />
          </div>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <input
              type="number"
              placeholder="Year"
              value={formData.year}
              onChange={(e) => setFormData({...formData, year: e.target.value})}
              className="border rounded-lg px-3 py-2"
            />
            <input
              type="number"
              placeholder="Current Mileage"
              value={formData.currentMileage}
              onChange={(e) => setFormData({...formData, currentMileage: e.target.value})}
              className="border rounded-lg px-3 py-2"
            />
          </div>
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Oil Change Interval (miles)</label>
              <input
                type="number"
                value={formData.oilChangeInterval}
                onChange={(e) => setFormData({...formData, oilChangeInterval: e.target.value})}
                className="border rounded-lg px-3 py-2 w-full"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Oil Change Interval (days)</label>
              <input
                type="number"
                value={formData.oilChangeIntervalDays}
                onChange={(e) => setFormData({...formData, oilChangeIntervalDays: e.target.value})}
                className="border rounded-lg px-3 py-2 w-full"
              />
            </div>
          </div>
          <div className="flex space-x-4">
            <button
              onClick={handleSubmit}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition-colors"
            >
              {car ? 'Update' : 'Add'} Vehicle
            </button>
            <button
              onClick={onCancel}
              className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const RecordForm = ({ onSubmit, onCancel }) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    mileage: '',
    oilType: 'Conventional',
    notes: ''
  });

  const handleSubmit = () => {
    if (!formData.mileage) {
      alert('Please enter the mileage');
      return;
    }
    onSubmit({
      ...formData,
      mileage: parseInt(formData.mileage)
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h3 className="text-xl font-semibold mb-4">Add Oil Change Record</h3>
        <div>
          <div className="mb-4">
            <label className="block text-sm text-gray-600 mb-1">Date</label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({...formData, date: e.target.value})}
              className="border rounded-lg px-3 py-2 w-full"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm text-gray-600 mb-1">Mileage</label>
            <input
              type="number"
              placeholder="Current mileage"
              value={formData.mileage}
              onChange={(e) => setFormData({...formData, mileage: e.target.value})}
              className="border rounded-lg px-3 py-2 w-full"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm text-gray-600 mb-1">Oil Type</label>
            <select
              value={formData.oilType}
              onChange={(e) => setFormData({...formData, oilType: e.target.value})}
              className="border rounded-lg px-3 py-2 w-full"
            >
              <option value="Conventional">Conventional</option>
              <option value="Full Synthetic">Full Synthetic</option>
              <option value="Synthetic Blend">Synthetic Blend</option>
              <option value="High Mileage">High Mileage</option>
            </select>
          </div>
          <div className="mb-6">
            <label className="block text-sm text-gray-600 mb-1">Notes (optional)</label>
            <textarea
              placeholder="Additional notes..."
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              className="border rounded-lg px-3 py-2 w-full h-20 resize-none"
            />
          </div>
          <div className="flex space-x-4">
            <button
              onClick={handleSubmit}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg transition-colors"
            >
              Add Record
            </button>
            <button
              onClick={onCancel}
              className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded-lg transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarMaintenanceApp;
