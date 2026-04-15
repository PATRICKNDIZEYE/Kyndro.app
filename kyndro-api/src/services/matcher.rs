use crate::models::job::MatchScore;

/// Compute a decomposable match score between a candidate profile and a job.
/// Each component is 0.0 - 1.0, final score is a weighted sum.
pub fn compute_match_score(
    candidate_titles: &[String],
    candidate_skills: &[String],
    candidate_domains: &[String],
    candidate_seniority: Option<&str>,
    candidate_locations: &[String],
    candidate_salary_floor: Option<i64>,
    candidate_open_to_remote: bool,
    job_title: &str,
    job_description: &str,
    job_location: Option<&str>,
    job_is_remote: bool,
    job_salary_min: Option<i64>,
    job_salary_max: Option<i64>,
) -> MatchScore {
    let title_sim = title_similarity(candidate_titles, job_title);
    let seniority = seniority_match(candidate_seniority, job_title);
    let required_skills = skill_overlap(candidate_skills, job_description);
    let preferred_skills = required_skills * 0.8; // Approximate
    let domain = domain_relevance(candidate_domains, job_description);
    let location = location_fit(candidate_locations, job_location, candidate_open_to_remote, job_is_remote);
    let comp = compensation_fit(candidate_salary_floor, job_salary_min, job_salary_max);
    let experience = 0.7; // Default — refine with years parsing later

    // Weighted sum
    let total = title_sim * 0.25
        + seniority * 0.10
        + required_skills * 0.20
        + preferred_skills * 0.05
        + domain * 0.10
        + location * 0.10
        + comp * 0.10
        + experience * 0.10;

    MatchScore {
        total,
        title_similarity: title_sim,
        seniority_match: seniority,
        required_skills_overlap: required_skills,
        preferred_skills_overlap: preferred_skills,
        domain_relevance: domain,
        location_fit: location,
        compensation_fit: comp,
        experience_sufficiency: experience,
    }
}

fn title_similarity(candidate_titles: &[String], job_title: &str) -> f64 {
    let job_lower = job_title.to_lowercase();
    candidate_titles
        .iter()
        .map(|t| {
            let t_lower = t.to_lowercase();
            let words_t: Vec<&str> = t_lower.split_whitespace().collect();
            let words_j: Vec<&str> = job_lower.split_whitespace().collect();
            let overlap = words_t.iter().filter(|w| words_j.contains(w)).count();
            let max_len = words_t.len().max(words_j.len()).max(1);
            overlap as f64 / max_len as f64
        })
        .fold(0.0_f64, f64::max)
}

fn seniority_match(candidate_seniority: Option<&str>, job_title: &str) -> f64 {
    let levels = ["intern", "junior", "mid", "senior", "staff", "principal", "director", "vp"];
    let job_lower = job_title.to_lowercase();

    let job_level = levels.iter().position(|l| job_lower.contains(l));
    let candidate_level = candidate_seniority
        .map(|s| levels.iter().position(|l| s.to_lowercase().contains(l)))
        .flatten();

    match (candidate_level, job_level) {
        (Some(c), Some(j)) => {
            let diff = (c as i32 - j as i32).unsigned_abs();
            match diff {
                0 => 1.0,
                1 => 0.7,
                2 => 0.3,
                _ => 0.1,
            }
        }
        _ => 0.5, // Unknown — neutral
    }
}

fn skill_overlap(candidate_skills: &[String], job_description: &str) -> f64 {
    if candidate_skills.is_empty() {
        return 0.5;
    }
    let desc_lower = job_description.to_lowercase();
    let matches = candidate_skills
        .iter()
        .filter(|s| desc_lower.contains(&s.to_lowercase()))
        .count();
    (matches as f64 / candidate_skills.len() as f64).min(1.0)
}

fn domain_relevance(candidate_domains: &[String], job_description: &str) -> f64 {
    if candidate_domains.is_empty() {
        return 0.5;
    }
    let desc_lower = job_description.to_lowercase();
    let matches = candidate_domains
        .iter()
        .filter(|d| desc_lower.contains(&d.to_lowercase()))
        .count();
    if matches > 0 { 1.0 } else { 0.3 }
}

fn location_fit(
    candidate_locations: &[String],
    job_location: Option<&str>,
    open_to_remote: bool,
    job_is_remote: bool,
) -> f64 {
    if job_is_remote && open_to_remote {
        return 1.0;
    }
    match job_location {
        Some(loc) => {
            let loc_lower = loc.to_lowercase();
            if candidate_locations.iter().any(|l| loc_lower.contains(&l.to_lowercase())) {
                1.0
            } else if open_to_remote && loc_lower.contains("remote") {
                1.0
            } else {
                0.2
            }
        }
        None => 0.5,
    }
}

fn compensation_fit(
    salary_floor: Option<i64>,
    job_min: Option<i64>,
    job_max: Option<i64>,
) -> f64 {
    match (salary_floor, job_max) {
        (Some(floor), Some(max)) => {
            if max >= floor { 1.0 } else { 0.2 }
        }
        (Some(floor), None) => {
            match job_min {
                Some(min) if min >= floor => 1.0,
                Some(_) => 0.5,
                None => 0.5, // Unknown comp — neutral
            }
        }
        _ => 0.5,
    }
}
