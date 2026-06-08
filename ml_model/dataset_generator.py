import pandas as pd
import numpy as np
import os

def generate_addiction_dataset(num_samples=5000, seed=42):
    np.random.seed(seed)
    
    # 0: Nicotine, 1: Alcohol, 2: Gaming, 3: Screen Time, 4: Caffeine, 5: Sugar/Fast Food
    addiction_types = ['Nicotine', 'Alcohol', 'Gaming', 'Screen Time', 'Caffeine', 'Sugar']
    
    data = []
    
    for _ in range(num_samples):
        # Select addiction type
        addiction_idx = np.random.choice(len(addiction_types))
        addiction = addiction_types[addiction_idx]
        
        # Base features with some dependency on addiction type
        if addiction == 'Alcohol':
            # Alcohol: High variability, higher potential financial cost, higher health impacts
            frequency_use = np.random.randint(1, 8)  # 1 to 7 days
            impact_sleep = np.random.randint(0, 5)   # 0 to 4 hours lost
            financial_cost = np.random.randint(5, 250) # $5 to $250 / week
            social_withdrawal = np.random.choice([0, 1, 2, 3], p=[0.2, 0.3, 0.3, 0.2])
            work_academic_impact = np.random.choice([0, 1, 2, 3], p=[0.3, 0.3, 0.2, 0.2])
            craving_intensity = np.random.randint(1, 6) # 1 to 5
            failed_quit_attempts = np.random.randint(0, 6) # 0 to 5
            tolerance_level = np.random.randint(0, 3) # 0 to 2
            withdrawal_symptoms = np.random.randint(0, 4) # 0 to 3
            base_weeks = 12
        elif addiction == 'Nicotine':
            # Nicotine: High frequency (often daily), medium financial cost, high craving, high tolerance
            frequency_use = np.random.choice([5, 6, 7], p=[0.1, 0.1, 0.8])
            impact_sleep = np.random.randint(0, 3)
            financial_cost = np.random.randint(10, 100)
            social_withdrawal = np.random.choice([0, 1, 2, 3], p=[0.7, 0.2, 0.08, 0.02])
            work_academic_impact = np.random.choice([0, 1, 2, 3], p=[0.7, 0.2, 0.08, 0.02])
            craving_intensity = np.random.choice([3, 4, 5], p=[0.2, 0.4, 0.4])
            failed_quit_attempts = np.random.randint(1, 7)
            tolerance_level = np.random.choice([1, 2], p=[0.3, 0.7])
            withdrawal_symptoms = np.random.randint(1, 4)
            base_weeks = 8
        elif addiction == 'Caffeine':
            # Caffeine: High frequency, low cost, low social/work impact, low recovery time
            frequency_use = np.random.choice([4, 5, 6, 7], p=[0.1, 0.1, 0.2, 0.6])
            impact_sleep = np.random.randint(0, 3)
            financial_cost = np.random.randint(2, 35)
            social_withdrawal = np.random.choice([0, 1, 2], p=[0.95, 0.04, 0.01])
            work_academic_impact = np.random.choice([0, 1, 2], p=[0.95, 0.04, 0.01])
            craving_intensity = np.random.randint(1, 5)
            failed_quit_attempts = np.random.randint(0, 4)
            tolerance_level = np.random.randint(0, 3)
            withdrawal_symptoms = np.random.randint(0, 3)
            base_weeks = 2
        elif addiction == 'Gaming':
            # Gaming: High frequency, low financial cost, medium-high sleep/social impact
            frequency_use = np.random.randint(2, 8)
            impact_sleep = np.random.randint(0, 5)
            financial_cost = np.random.randint(0, 50)
            social_withdrawal = np.random.choice([0, 1, 2, 3], p=[0.2, 0.3, 0.3, 0.2])
            work_academic_impact = np.random.choice([0, 1, 2, 3], p=[0.3, 0.3, 0.2, 0.2])
            craving_intensity = np.random.randint(1, 6)
            failed_quit_attempts = np.random.randint(0, 5)
            tolerance_level = np.random.randint(0, 3)
            withdrawal_symptoms = np.random.randint(0, 3)
            base_weeks = 6
        elif addiction == 'Screen Time':
            # Screen Time: Daily use, zero financial cost, high sleep/social impact, low-medium physical withdrawal
            frequency_use = 7
            impact_sleep = np.random.randint(0, 5)
            financial_cost = 0
            social_withdrawal = np.random.choice([0, 1, 2, 3], p=[0.2, 0.4, 0.3, 0.1])
            work_academic_impact = np.random.choice([0, 1, 2, 3], p=[0.3, 0.4, 0.2, 0.1])
            craving_intensity = np.random.randint(2, 6)
            failed_quit_attempts = np.random.randint(0, 5)
            tolerance_level = np.random.randint(0, 3)
            withdrawal_symptoms = np.random.randint(0, 3)
            base_weeks = 4
        else: # Sugar
            # Sugar: High frequency, low-medium cost, medium craving, low social impact
            frequency_use = np.random.randint(3, 8)
            impact_sleep = np.random.randint(0, 3)
            financial_cost = np.random.randint(5, 75)
            social_withdrawal = np.random.choice([0, 1, 2], p=[0.8, 0.15, 0.05])
            work_academic_impact = np.random.choice([0, 1, 2], p=[0.85, 0.12, 0.03])
            craving_intensity = np.random.randint(2, 6)
            failed_quit_attempts = np.random.randint(0, 6)
            tolerance_level = np.random.randint(0, 3)
            withdrawal_symptoms = np.random.randint(0, 3)
            base_weeks = 3

        # Normalize financial cost for score scoring (cap at $150/week for equivalent impact)
        norm_cost = min(financial_cost / 50.0, 4.0)
        
        # Calculate Weighted Addiction Severity Score
        # Matches DSM-5 scoring logic: severity depends on symptoms, failed control, and life impairment
        score = (
            (frequency_use * 1.0) +
            (impact_sleep * 2.0) +
            (norm_cost * 1.5) +
            (social_withdrawal * 4.0) +
            (work_academic_impact * 4.0) +
            (craving_intensity * 2.5) +
            (failed_quit_attempts * 1.0) +
            (tolerance_level * 3.0) +
            (withdrawal_symptoms * 3.5)
        )
        
        # Add random noise to make the classification boundary realistic
        score += np.random.normal(0, 2.0)
        
        # Categorize Severity Level
        # Max theoretical score is around 60+.
        if score < 18:
            severity = 0  # Mild
        elif score < 38:
            severity = 1  # Moderate
        else:
            severity = 2  # Severe
            
        # Calculate Recovery Time (in weeks)
        # Higher severity, higher base weeks, and higher cravings yield longer recovery times
        recovery_time = base_weeks + (severity * 6) + (craving_intensity * 1.2) + np.random.normal(0, 1.0)
        recovery_time = max(1, round(recovery_time))
        
        data.append({
            'addiction_type': addiction_idx,  # Encoded
            'frequency_use': int(frequency_use),
            'impact_sleep': int(impact_sleep),
            'financial_cost': float(financial_cost),
            'social_withdrawal': int(social_withdrawal),
            'work_academic_impact': int(work_academic_impact),
            'craving_intensity': int(craving_intensity),
            'failed_quit_attempts': int(failed_quit_attempts),
            'tolerance_level': int(tolerance_level),
            'withdrawal_symptoms': int(withdrawal_symptoms),
            'severity': int(severity),
            'recovery_time': int(recovery_time)
        })
        
    df = pd.DataFrame(data)
    return df

if __name__ == '__main__':
    # Ensure directory exists
    os.makedirs('ml_model', exist_ok=True)
    
    print("Generating synthetic dataset...")
    df = generate_addiction_dataset()
    
    output_path = os.path.join('ml_model', 'addiction_dataset.csv')
    df.to_csv(output_path, index=False)
    print(f"Dataset saved to {output_path}")
    print(df.head())
    print("\nSeverity value counts:")
    print(df['severity'].value_counts())
    print("\nMean recovery time per severity level:")
    print(df.groupby('severity')['recovery_time'].mean())
