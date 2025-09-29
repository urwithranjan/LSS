lssMvcApp.controllerProvider.register("StaffTKCtrl", ['$scope', 'commonLssService', function ($scope, commonLssService) {
    updateTokens();
    $scope.$on("fieldSettingsLoaded", function (e, labels) {
        commonLssService.setTitle("Staff TimeKeeper");
        commonLssService.updateFieldSettingsWithMatterInfo("", "");

        //var url = window.location.hash;
        //var Ids = url.substring(url.lastIndexOf('/') + 1);
        //var _popupIndicator = Ids.split(",")[0];
        var params = commonLssService.getPopupParameters();
        if(params != undefined)
        var _empId = params.empId;

        //if (_popupIndicator === "POPUP") {
        //    //$('#layoutHeader').hide(); //Hide the layout header.
        //    //$('#layoutFooter').hide(); //Hide the layout footer.
        //}

        //$scope.Labels = GetScreenLocalizationLabels("LawFirmLookup");
        $scope.Labels = commonLssService.getCurrentLabels();

        $scope.listViewTemplateLawyerInfo = $("#templateLawyerInfo").html();
        $scope.listViewTemplateEducation = $("#templateEducationInfo").html();
        $scope.listViewTemplateOther = $("#templaterOtherInfo").html();

        $scope.lawyerGlobalRatingGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Lawyer Global Rating Grid Export', 'lawyerGlobalRatingGrid'));
        $scope.lawyerDivisionRatingGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Lawyer Div Ratings Grid Export', 'lawyerDivisionRatingGrid'));
        $scope.lawyerDivisionOffRatingGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Lawyer Div Off Ratings Grid Export', 'lawyerDivisionOffRatingGrid'));
        $scope.lawyerMatterRatingGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Lawyer Matter Rating Grid Export', 'lawyerMatterRatingGrid'));
        $scope.lawyerLicensingGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Lawyer Licensing Grid Export', 'lawyerLicensingGrid'));
        $scope.lawyerPracticeGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Lawyer Practice Grid Export', 'lawyerPracticeGrid'));
        $scope.lawyerPerRatingGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Lawyer Per Rating Grid Export', 'lawyerPerRatingGrid'));

        var inputData = {
            iEnvId: localStorageService.get("userProfileData").EnvId,
            iEmpId: _empId
        };

        //Information Tab
        $scope.LawyerInfoSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getLawyerInfoAPI,
                        data: inputData,
                        dataType: "json",
                        async: false,
                        success: function (result) {
                            if (result.length > 0)
                                setTimeout(function () {
                                    options.success(result);
                                }, 500);
                            else
                                setTimeout(function () {
                                options.success([{
                                    EmployeeID: '', CompanyId: '', OfficeId: '', FirstName: '', LastName: '', MiddleInitial: '', PhoneNo: '',
                                    FaxNo: '', UserGroupCd: '', EmployeeCd: '', CompanyName: '', ADDRESS1: '', ADDRESS2: '', ADDRESS3: '', City: '',
                                    CountryCd: '', PostalCd: '', StateCd: '', TimekeeperCategoryDesc: '', EmailAddress: ''
                                }]);
                                }, 500);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            }
        });

        //Approved Rates Tab
        var result = $.ajax({
            url: getLawyerApprovedRateAPI,
            data: inputData,
            dataType: "json",
            async: false,
            success: function (result) {
            },
            error: function (result) {
                alert(result);
            }
        });

        //Approved Rates Tab - GlobalRate
        var GlobalRate = $.grep(result.responseJSON, function (e) { return e.Rate_Type == "Global_Rate"; });
        $scope.LawyerGlobalRatingSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    setTimeout(function () {
                        options.success(GlobalRate);
                    }, 500);
                }
            },
            pageSize: $scope.lawyerGlobalRatingGridOptions.pageable.pageSize
        });

        $scope.lawyerGlobalRatingGridOptions.autoBind = true;
        $scope.lawyerGlobalRatingGridOptions.selectable = true;
        $scope.lawyerGlobalRatingGridOptions.columns = [
            { field: "Rate", title: $scope.Labels.Rate_AR, template: "#= kendo.toString(Rate, 'c0') #" },
            { field: "Effective_Dt", title: $scope.Labels.EffectiveDate, template: "#= kendo.toString(kendo.parseDate(Effective_Dt, 'yyyy-MM-dd'), 'MM/dd/yyyy') #" }];

        //Approved Rates Tab - DivisionRate
        var DivisionRate = $.grep(result.responseJSON, function (e) { return e.Rate_Type == "Div_Rate"; });
        $scope.LawyerDivisionRatingSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    setTimeout(function () {
                        options.success(DivisionRate);
                    }, 500);
                }
            },
            pageSize: $scope.lawyerDivisionRatingGridOptions.pageable.pageSize
        });

        $scope.lawyerDivisionRatingGridOptions.autoBind = true;
        $scope.lawyerDivisionRatingGridOptions.selectable = true;
        $scope.lawyerDivisionRatingGridOptions.columns = [
            { field: "Division", title: $scope.Labels.Division_AR },
            { field: "Rate", title: $scope.Labels.Rate_AR, template: "#= kendo.toString(Rate, 'c0') #" },
            { field: "Effective_Dt", title: $scope.Labels.EffectiveDate, template: "#= kendo.toString(kendo.parseDate(Effective_Dt, 'yyyy-MM-dd'), 'MM/dd/yyyy') #" }
        ];

        //Approved Rates Tab - DivisionOfficeRate
        var DivisionOfficeRate = $.grep(result.responseJSON, function (e) { return e.Rate_Type == "Div_Off_Rate"; });
        $scope.LawyerDivisionOfficeRatingSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    setTimeout(function () {
                        options.success(DivisionOfficeRate);
                    }, 500);
                }
            },
            pageSize: $scope.lawyerDivisionOffRatingGridOptions.pageable.pageSize
        });

        $scope.lawyerDivisionOffRatingGridOptions.autoBind = true;
        $scope.lawyerDivisionOffRatingGridOptions.selectable = true;
        $scope.lawyerDivisionOffRatingGridOptions.columns = [
                { field: "Division", title: $scope.Labels.Division_AR },
                { field: "Division_Office", title: $scope.Labels.DivisionOffice_AR },
                { field: "Rate", title: $scope.Labels.Rate_AR, template: "#= kendo.toString(Rate, 'c0') #" },
                { field: "Effective_Dt", title: $scope.Labels.EffectiveDate, template: "#= kendo.toString(kendo.parseDate(Effective_Dt, 'yyyy-MM-dd'), 'MM/dd/yyyy') #" }
        ];

        //Approved Rates Tab - MatterRate
        var MatterRate = $.grep(result.responseJSON, function (e) { return e.Rate_Type == "Matter_Rate"; });
        $scope.LawyerMatterRatingSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    setTimeout(function () {
                        options.success(MatterRate);
                    }, 500);
                }
            },
            pageSize: $scope.lawyerMatterRatingGridOptions.pageable.pageSize
        });

        $scope.lawyerMatterRatingGridOptions.autoBind = true;
        $scope.lawyerMatterRatingGridOptions.selectable = true;
        $scope.lawyerMatterRatingGridOptions.columns = [
            { field: "Matter_Name", title: $scope.Labels.MatterName },
            { field: "Rate", title: $scope.Labels.Rate_AR,
                    attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"}, template: "#= kendo.toString(Rate, 'n2') #" },
            { field: "Effective_Dt", title: $scope.Labels.EffectiveDate, template: "#= kendo.toString(kendo.parseDate(Effective_Dt, 'yyyy-MM-dd'), 'MM/dd/yyyy') #" }
        ];

        //Credentials Tab - Education Tab
        $scope.LawyerEducSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getLawyerEducationInfoAPI,
                        data: inputData,
                        dataType: "json",
                        async: false,
                        success: function (result) {
                            if (result.length > 0)
                                setTimeout(function () {
                                    options.success(result);
                                }, 500);
                            else
                                setTimeout(function () {
                                options.success([{
                                    UNDERGRADUATE_SCHOOL_ID: '', UNDERGRADUATE_SCHOOL: '', UNDERGRADUATE_DEGREE: '',
                                    UNDERGRADUATE_YEAR: '', UNDERGRADUATE_ADDITIONAL_DESC: '', GRADUATE1_SCHOOL_ID: '',
                                    GRADUATE1_SCHOOL: '', GRADUATE1_DEGREE: '', GRADUATE1_YEAR: '', GRADUATE1_ADDITIONAL_DESC: '',
                                    GRADUATE2_SCHOOL_ID: '', GRADUATE2_SCHOOL: '', GRADUATE2_DEGREE: '', GRADUATE2_YEAR: '',
                                    GRADUATE2_ADDITIONAL_DESC: '', LAW_SCHOOL_ID: '', LAW_SCHOOL: '', LAW_DEGREE: '',
                                    LAW_YEAR: '', LAW_ADDITIONAL_DESC: '', OTHER_ADDITIONAL_DESC: ''
                                }]);
                                }, 500);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            }
        });

        //Credentials Tab - License Tab
        $scope.LawyerLicenseSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getLawyerLicenseInfoAPI,
                        data: inputData,
                        dataType: "json",
                        success: function (result) {
                            setTimeout(function () {
                                options.success(result);
                            }, 500);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            },
            pageSize: $scope.lawyerLicensingGridOptions.pageable.pageSize
        });

        $scope.lawyerLicensingGridOptions.autoBind = true;
        $scope.lawyerLicensingGridOptions.selectable = true;
        $scope.lawyerLicensingGridOptions.columns = [
            { field: "State_Name", title: $scope.Labels.StateProvince },
            { field: "CaseTypeDesc", title: $scope.Labels.Court01 },
            { field: "Year_Admitted", title: $scope.Labels.YearAdmitted },
            { field: "Jurisdiction_Type_Desc", title: $scope.Labels.Trial },
            { field: "APPEALS_IND", title: $scope.Labels.Appeals },
            { field: "ADDITIONAL_DESC", title: $scope.Labels.CourtyDistrictAppealsCourt }
        ];

        //Credentials Tab - PracticeArea Tab
        $scope.LawyerPracticeSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getLawyerPracticeAreaInfoAPI,
                        data: inputData,
                        dataType: "json",
                        success: function (result) {
                            setTimeout(function () {
                                options.success(result);
                            }, 500);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            },
            pageSize: $scope.lawyerPracticeGridOptions.pageable.pageSize
        });

        $scope.lawyerPracticeGridOptions.autoBind = true;
        $scope.lawyerPracticeGridOptions.selectable = true;
        $scope.lawyerPracticeGridOptions.columns = [
            { field: "FIRM_PCT", title: $scope.Labels.PracticeArea },
            { field: "NO_OF_YEARS", title: $scope.Labels.NoofYears },
            { field: "TYPE_OF_LAW_DESC", title: $scope.Labels.Percentofpractice },
            { field: "PROFESSIONAL_ORGANIZATIONS_DESC", title: $scope.Labels.ProfessionalOrgs }
        ];

        //Credentials Tab - Others Tab
        $scope.LawyerOtherSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getLawyerOtherInfoAPI,
                        data: inputData,
                        dataType: "json",
                        success: function (result) {
                            if (result.length > 0)
                                setTimeout(function () {
                                    options.success(result);
                                }, 500);
                            else
                                setTimeout(function () {
                                options.success([{ attorney_additional_data: '', attorney_additional_dataComments: '' }]);
                                }, 500);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            }
        });

        //Performance Rating Tab
        $scope.LawyerPerRatingInfoSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getLawyerPerfRating_AllAPI,
                        data: inputData,
                        dataType: "json",
                        success: function (result) {
                            setTimeout(function () {
                                options.success(result);
                            }, 500);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            },
            pageSize: $scope.lawyerPerRatingGridOptions.pageable.pageSize
        });

        $scope.lawyerPerRatingGridOptions.autoBind = true;
        $scope.lawyerPerRatingGridOptions.selectable = true;
        $scope.lawyerPerRatingGridOptions.columns = [
            { field: "MatterName", title: $scope.Labels.MatterName },
            { field: "MatterId", title: $scope.Labels.MatterId ,attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"}
},
            { field: "CaseTypeDesc", title: $scope.Labels.CaseType },
            { field: "ClaimHandler", title: $scope.Labels.ClaimHandler },
            { field: "Composite_Rating", title: $scope.Labels.Rating }
        ];

    });
}]);