import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Schedule_Feedback_Post from "../../component/schedule/Schedule_Feedback_Post";


const ScheduleFeedbackPostPage = (props) => {
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Interview Evaluation & Feedback | Talent OS";
  }, []);

  const handleBack = () => {
    navigate("/schedule");
  };

  const handleSuccess = () => {
    navigate("/schedule");
  };

  return (
    <Schedule_Feedback_Post
      onBack={handleBack}
      onSuccess={handleSuccess}
      {...props}
    />
  );
};

export default ScheduleFeedbackPostPage;
