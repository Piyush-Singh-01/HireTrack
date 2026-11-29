import React, { useEffect, useState, useRef } from "react";
import { useUpdateUser } from "../../hooks/useUserAndRole";
import { Eye, EyeOff, X, ChevronDown, Loader2 } from "lucide-react";

function EditPopup({ isOpen, onClose, selectedUserId, getusers }) {
  const updateItemuser = useUpdateUser();
  const user = getusers?.find((s) => s._id === selectedUserId);
  const uniquePositions = [
    ...new Set((getusers || []).map((u) => u.Position).filter(Boolean)),
  ];

  const [isPositionDropdownOpen, setIsPositionDropdownOpen] = useState(false);
  const positionDropdownRef = useRef(null);

  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [position, setPosition] = useState("");
  const [number, setNumber] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        positionDropdownRef.current &&
        !positionDropdownRef.current.contains(event.target)
      ) {
        setIsPositionDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (user) {
      setName(user.Name || "");
      setDepartment(user.Role || "Admin");
      setPosition(user.Position || "");
      setNumber(user.ContactNumber || "");
      setEmail(user.Email || "");
      setPassword(""); // Don't pre-fill hashed password
    }
  }, [user]);

  if (!isOpen) return null;

  const filteredPositions = uniquePositions.filter((pos) =>
    pos.toLowerCase().includes(position.toLowerCase())
  );

  const handleSubmit = (e) => {
    e.preventDefault();

    updateItemuser.mutate(
      {
        _id: selectedUserId,
        Name: name,
        Role: department,
        Position: position,
        ContactNumber: number,
        Email: email,
        ...(password ? { password } : {}), // Only send password if changed
      },
      {
        onSuccess: () => {
          onClose();
        },
      }
    );
  };

  const inputBaseClass =
    "w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 transition-colors focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl bg-white shadow-2xl border border-slate-100 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Edit User Details
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Update team member profile, role, and access credentials.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Peter Parker"
                className={inputBaseClass}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            {/* Position & Department Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Position Combobox */}
              <div className="relative" ref={positionDropdownRef}>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Position
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="e.g. UI/UX Designer"
                    autoComplete="off"
                    className={`${inputBaseClass} pr-9`}
                    value={position}
                    onChange={(e) => {
                      setPosition(e.target.value);
                      setIsPositionDropdownOpen(true);
                    }}
                    onFocus={() => setIsPositionDropdownOpen(true)}
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() =>
                      setIsPositionDropdownOpen(!isPositionDropdownOpen)
                    }
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-150 ${
                        isPositionDropdownOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                </div>

                {isPositionDropdownOpen && filteredPositions.length > 0 && (
                  <div className="absolute z-20 mt-1.5 w-full rounded-xl border border-slate-200 bg-white py-1 shadow-lg max-h-40 overflow-y-auto">
                    {filteredPositions.map((pos) => (
                      <div
                        key={pos}
                        className="px-3.5 py-2 text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-700 cursor-pointer transition-colors"
                        onClick={() => {
                          setPosition(pos);
                          setIsPositionDropdownOpen(false);
                        }}
                      >
                        {pos}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Department / Role */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Department / Role
                </label>
                <div className="relative">
                  <select
                    className={`${inputBaseClass} appearance-none pr-9 cursor-pointer`}
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  >
                    <option value="Admin">Admin</option>
                    <option value="Interviewer">Interviewer</option>
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            {/* Contact Number & Email Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Phone Number
                </label>
                <input
                  type="tel"
                  placeholder="9876543210"
                  name="ContactNumber"
                  className={inputBaseClass}
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                  maxLength={10}
                  inputMode="numeric"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="peter@company.com"
                  name="Email"
                  className={inputBaseClass}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium text-slate-700">
                  New Password
                </label>
                <span className="text-[11px] text-slate-400">
                  Leave blank to keep current password
                </span>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  name="password"
                  className={`${inputBaseClass} pr-10`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={updateItemuser.isPending}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateItemuser.isPending}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white shadow-xs hover:bg-blue-700 transition-colors cursor-pointer disabled:opacity-60"
            >
              {updateItemuser.isPending && (
                <Loader2 className="w-4 h-4 animate-spin" />
              )}
              {updateItemuser.isPending ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditPopup;