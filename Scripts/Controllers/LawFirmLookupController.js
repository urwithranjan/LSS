/// <reference path="HomeController.js" /> 
lssMvcApp.controllerProvider.register("LawFirmLookupCtrl", ['$scope', '$timeout', '$controller', 'commonLssService', '$http', 'lssAPIFactory', function ($scope, $timeout, $controller, commonLssService, $http, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Law Firm Lookup");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmLawfirmLookup) != 'undefined')
            confirmLeavePage(event, $scope.frmLawfirmLookup.$dirty, commonLssService.getTarget())
        localStorageService.add("cDirty", 'false');
    });
    var url = window.location.hash;
    if (url.indexOf("Tools/LawFirmLookup") > -1) {
        $scope.IsOpenFromTools = true;
    }
    else {
        $scope.IsOpenFromTools = false;
    }
    profileData = localStorageService.get("userProfileData");
    var glblEmpId;
    var fassignColumn = 9;
    var lassignColumn = 4;
    var preventActionFirmPrac = false;
    $scope.Lookup = false;
    $scope.lfOfficeId = 0;
    $scope.ClientReferenc = 0;
    localStorageService.add("AssignedLawFirmData", null);
    if (localStorageService.get("ParentScreenData") !== null) {
        //$('#layoutHeader').hide(); //Hide the layout header.
        //$('#layoutFooter').hide(); //Hide the layout footer.
        $("#lfTitle").hide();
        $("#FirmNameCombobox").val(localStorageService.get("ParentScreenData").CompanyName);
        $scope.Lookup = true;
    }

    var params = commonLssService.getPopupParameters();
    if (params != undefined)
        var _popupIndicator = params.popupIndicator;

    if (_popupIndicator === "POPUP") {
        $("#btnAdd").css('visibility', 'visible');
        $("#btnAdd").hide();
        $scope.ClientReferenc = 0;
        $scope.ClientReferenceGridOptions = function (dataItem) {
            var ClientReferenceGrid = jQuery.extend({}, commonLssService.lssGridConfig('LSS Client refrences Grid Export', 'ClientReferenceGrid' + dataItem.OfficeId));
            ClientReferenceGrid.columns = [
            { field: "Company", title: $scope.Labels.lblLFCompany },
            { field: "Works", title: $scope.Labels.lblLFWorks },
                { field: "Contact", title: $scope.Labels.lblLFContact }];
            return ClientReferenceGrid;
        };
        $("#DivisionDetailsGrid").hide();
    }
    else {
        $("#btnAdd").show();
        $scope.ClientReferenc = 1;
        $scope.ClientReferenceGridOptions = function (dataItem) {
            var ClientReferenceGrid = jQuery.extend({}, commonLssService.lssGridConfig('LSS Client refrences Grid Export', 'ClientReferenceGrid' + dataItem.OfficeId));
            ClientReferenceGrid.columns = [
            { field: "Company", title: $scope.Labels.Company },
            { field: "Works", title: $scope.Labels.Works },
                { field: "Contact", title: $scope.Labels.Contact },
            {
                field: "", title: $scope.Labels.CotactId, template: kendo.template($("#contactTemplate").html())
            }];
            return ClientReferenceGrid;
        };
    }

    $.ajax({
        url: getMatterDivisionIDAPI,
        async: false,
        data: {
            iEnvId: localStorageService.get("userProfileData").EnvId,
            MatterID: localStorageService.get("MatterId"),
        },
        dataType: "json",
        success: function (result) {
            $scope.DivisionId = result;
        }
    });

    $.ajax({
        url: CheckFirmApprovalAssignmentAPI,
        async: false,
        data: {
            iEnvId: localStorageService.get("userProfileData").EnvId,
            DivisionID: $scope.DivisionId
        },
        dataType: "json",
        success: function (result) {
            $scope.FirmApprovalAssignment = result;
        }
    });





    var timekeeperDetailScope = $scope.$new();
    var timekeeperDetailController = $controller('LawFirmLookupTimekeeperCtrl', {
        $scope: timekeeperDetailScope
    });
    $scope.CompanyName = localStorageService.get("userProfileData").CompanyName;
    var searchDirScope = $scope.$new();
    var searchDirController = $controller('SearchDirCtrl', {
        $scope: searchDirScope
    })

    $scope.currentCompanyTypeCode = localStorageService.get("userProfileData").CompanyTypeCode;
    $scope.currentUserGroupCode = localStorageService.get("userProfileData").UserGroupCode;
    $scope.disableLawfirm = ($scope.currentCompanyTypeCode === 'L');
    $scope.showFirmGrid = false;
    $scope.showLawGrid = false;
    $scope.showMessage = true;
    $scope.isNewSearch = false;
    $scope.expandedRow = null;
    $scope.expandedLawyerRow = null;
    $scope.expandedAddRow = null;
    $scope.expandedPerRow = null;
    $scope.preventSearchFromShowing = false;
    var panelBar = $("#panelbarLF").kendoPanelBar().data("kendoPanelBar");
    $scope.currentLawfirm = null;

    //$scope.Labels = GetScreenLocalizationLabels("LawFirmLookup");
    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.comboboxModel = [
          { text: "Yes", value: "Y" },
          { text: "No", value: "N" }];

    $scope.listViewFirmInfo = this;

    $scope.listViewOffAddInfo = this;

    $scope.onTabSelect = function (e) {
        $scope.listViewFirmInfo.cancel();
    };

    $scope.onTabSelectLawyer = function (e) {
        $scope.listViewLayerInfo.cancel();
        $scope.listViewLayerEducInfo.cancel();
    };
    $scope.onTabSelectOff = function (e) {
        $scope.listViewOffAddInfo.cancel();
    };

    $scope.lawyerLicensingGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Lawyer Licensing Grid Export', 'lawyerLicensingGrid'));
    $scope.lawyerPracticeGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Lawyer Practice Grid Export', 'lawyerPracticeGrid'));
    $scope.lawyerGlobalRatingGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Lawyer Global Rating Grid Export', 'lawyerGlobalRatingGrid'));
    $scope.lawyerDivisionRatingGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Lawyer Div Ratings Grid Export', 'lawyerDivisionRatingGrid'));
    $scope.lawyerDivisionOffRatingGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Lawyer Div Off Ratings Grid Export', 'lawyerDivisionOffRatingGrid'));
    $scope.lawyerMatterRatingGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Lawyer Matter Rating Grid Export', 'lawyerMatterRatingGrid'));
    $scope.lawyerLOBRatingGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Lawyer LOB Rating Grid Export', 'lawyerLOBRatingGrid'));
    var lawyerPerRatingGridOpt = jQuery.extend({}, commonLssService.lssGridConfig('LSS Lawyer Per Rating Grid Export', 'lawyerPerRatingGrid'));
    $scope.FirmPracticeGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Firm Pratice Grid Export', 'firmPracticeGrid'));


    $scope.LawLkupGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Law Lookup Grid Export', 'theLawGrid'));

    $scope.LawLkupGridOptions.dataSource = {
        transport: {
            read: {
                url: getLkUpSearchResultsForLawyerAPI,
                type: "json",
                type: 'POST',
                contentType: 'application/json; charset=utf-8'
            },
            parameterMap: function (data, type) {
                $scope.gridData = $scope.takeGridData();
                return JSON.stringify($scope.gridData);
            }
        },
        pageSize: $scope.LawLkupGridOptions.pageable.pageSize,
        schema: {
            model: {
                fields: {
                    LawyerName: { type: "string" },
                    CompanyName: { type: "string" },
                    Rating: { type: "number" },
                    OfficeName: { type: "string" }
                }
            }
        }
    };

    $scope.LawLkupGridOptions.detailCollapse = function (e) {
        if ($scope.collapsedlistViewLayerInfo) {
            $scope.collapsedlistViewLayerInfo.cancel();
        }
        $scope.listViewLayerInfo.cancel();
    };
    $scope.LawLkupGridOptions.detailExpand = function (e) {
        if ($scope.expandedLawyerRow != null && $scope.expandedLawyerRow[0] != e.masterRow[0]) {
            $scope.theLawGrid.collapseRow($scope.expandedLawyerRow);
        }
        $scope.expandedLawyerRow = e.masterRow;
    };
    $scope.LawLkupGridOptions.detailInit = function (e) {
        glblEmpId = e.data.EmployeeId;
        $scope.tabStripLawyer = e.detailRow.find(".Lawyertab-details").data("kendoTabStrip");
        $scope.tabStripLawyer.bind("select", $scope.onTabSelectLawyer);

        $scope.onSelectInformation = function (e) {
            localStorageService.add("cDirty", 'false');
            if (localStorageService.get("cDirty") == 'true') {
                e.preventDefault();
                e.stopPropagation();
                bootbox.dialog({
                    message: "Are you sure you want to leave?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                localStorageService.add("cDirty", 'false');
                                $("#tInformation").click();
                            }
                        },
                        No: {
                            label: CommonLabels.No,
                            callback: function () {
                                localStorageService.add("cDirty", 'true');
                            }
                        }
                    }
                });
            }
        }

        $scope.onSelectApprovedRates = function (e) {
            localStorageService.add("cDirty", 'false');
            if (localStorageService.get("cDirty") == 'true') {
                e.preventDefault();
                e.stopPropagation();
                bootbox.dialog({
                    message: "Are you sure you want to leave?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                localStorageService.add("cDirty", 'false');
                                $("#tApprovedRates").click();
                            }
                        },
                        No: {
                            label: CommonLabels.No,
                            callback: function () {
                                localStorageService.add("cDirty", 'true');
                            }
                        }
                    }
                });
            }
        }

        $scope.onSelectCredentials = function (e) {
            localStorageService.add("cDirty", 'false');
            if (localStorageService.get("cDirty") == 'true') {
                e.preventDefault();
                e.stopPropagation();
                bootbox.dialog({
                    message: "Are you sure you want to leave?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                localStorageService.add("cDirty", 'false');
                                $("#tCredentials").click();
                            }
                        },
                        No: {
                            label: CommonLabels.No,
                            callback: function () {
                                localStorageService.add("cDirty", 'true');
                            }
                        }
                    }
                });
            }
        }

        $scope.onSelectPerfRating = function (e) {
            localStorageService.add("cDirty", 'false');
            if (localStorageService.get("cDirty") == 'true') {
                e.preventDefault();
                e.stopPropagation();
                bootbox.dialog({
                    message: "Are you sure you want to leave?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                localStorageService.add("cDirty", 'false');
                                $("#tPerfRating").click();
                            }
                        },
                        No: {
                            label: CommonLabels.No,
                            callback: function () {
                                localStorageService.add("cDirty", 'true');
                            }
                        }
                    }
                });
            }
        }


        $scope.onSelectEducation = function (e) {
            localStorageService.add("cDirty", 'false');
            if (localStorageService.get("cDirty") == 'true') {
                e.preventDefault();
                e.stopPropagation();
                bootbox.dialog({
                    message: "Are you sure you want to leave?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                localStorageService.add("cDirty", 'false');
                                $("#tEducation").click();
                            }
                        },
                        No: {
                            label: CommonLabels.No,
                            callback: function () {
                                localStorageService.add("cDirty", 'true');
                            }
                        }
                    }
                });
            }
        }

        $scope.onSelectLicensing = function (e) {
            localStorageService.add("cDirty", 'false');
            if (localStorageService.get("cDirty") == 'true') {
                e.preventDefault();
                e.stopPropagation();
                bootbox.dialog({
                    message: "Are you sure you want to leave?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                localStorageService.add("cDirty", 'false');
                                $("#tLicensing").click();
                            }
                        },
                        No: {
                            label: CommonLabels.No,
                            callback: function () {
                                localStorageService.add("cDirty", 'true');
                            }
                        }
                    }
                });
            }
        }

        $scope.onSelectPracticeArea = function (e) {
            localStorageService.add("cDirty", 'false');
            if (localStorageService.get("cDirty") == 'true') {
                e.preventDefault();
                e.stopPropagation();
                bootbox.dialog({
                    message: "Are you sure you want to leave?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                localStorageService.add("cDirty", 'false');
                                $("#tPracticeArea").click();
                            }
                        },
                        No: {
                            label: CommonLabels.No,
                            callback: function () {
                                localStorageService.add("cDirty", 'true');
                            }
                        }
                    }
                });
            }
        }

        $scope.onSelectOther = function (e) {
            localStorageService.add("cDirty", 'false');
            if (localStorageService.get("cDirty") == 'true') {
                e.preventDefault();
                e.stopPropagation();
                bootbox.dialog({
                    message: "Are you sure you want to leave?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                localStorageService.add("cDirty", 'false');
                                $("#tOther").click();
                            }
                        },
                        No: {
                            label: CommonLabels.No,
                            callback: function () {
                                localStorageService.add("cDirty", 'true');
                            }
                        }
                    }
                });
            }
        }


        var inputData = {
            iEnvId: localStorageService.get("userProfileData").EnvId,
            iEmpId: e.data.EmployeeId
        };

        $scope.LawyerInfoSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getLawyerInfoAPI,
                        data: inputData,
                        dataType: "json",
                        success: function (result) {
                            if (result.length > 0)
                                options.success(result);
                            else
                                options.success([{
                                    EmployeeID: '', CompanyId: '', OfficeId: '', FirstName: '', LastName: '', MiddleInitial: '', PhoneNo: '',
                                    FaxNo: '', UserGroupCd: '', EmployeeCd: '', CompanyName: '', ADDRESS1: '', ADDRESS2: '', ADDRESS3: '', City: '',
                                    CountryCd: '', PostalCd: '', StateCd: '', TimekeeperCategoryDesc: '', EmailAddress: ''
                                }]);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            }
        });


        $scope.collapsedlistViewLayerInfo = $scope.listViewLayerInfo;
        $scope.listViewLayerInfo = e.detailRow.find(".lawyerInfo-details").data("kendoListView");
        ////Attach the datasource to the detail Firm Info listview
        $scope.listViewLayerInfo.setDataSource($scope.LawyerInfoSource);

        $scope.LawyerPerRatingInfoSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getLawyerPerfRating_AllAPI,
                        data: inputData,
                        dataType: "json",
                        success: function (result) {
                            options.success(result);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            },
            pageSize: lawyerPerRatingGridOpt.pageable.pageSize
        });

        $scope.listViewLawyerPerRating = e.detailRow.find(".lawyerPerRatingGrid").data("kendoGrid");
        $scope.listViewLawyerPerRating.setDataSource($scope.LawyerPerRatingInfoSource);

        $scope.LawyerEducSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getLawyerEducationInfoAPI,
                        cache: false,
                        async: false,
                        data: inputData,
                        dataType: "json",
                        success: function (result) {
                            if (result.length > 0) {
                                options.success(result);
                            }
                            else {
                                options.success([{
                                    UNDERGRADUATE_SCHOOL_ID: '', UNDERGRADUATE_SCHOOL: '', UNDERGRADUATE_DEGREE: '',
                                    UNDERGRADUATE_YEAR: '', UNDERGRADUATE_ADDITIONAL_DESC: '', GRADUATE1_SCHOOL_ID: '',
                                    GRADUATE1_SCHOOL: '', GRADUATE1_DEGREE: '', GRADUATE1_YEAR: '', GRADUATE1_ADDITIONAL_DESC: '',
                                    GRADUATE2_SCHOOL_ID: '', GRADUATE2_SCHOOL: '', GRADUATE2_DEGREE: '', GRADUATE2_YEAR: '',
                                    GRADUATE2_ADDITIONAL_DESC: '', LAW_SCHOOL_ID: '', LAW_SCHOOL: '', LAW_DEGREE: '',
                                    LAW_YEAR: '', LAW_ADDITIONAL_DESC: '', OTHER_ADDITIONAL_DESC: ''
                                }]);
                            }
                            $scope.LawyerEduInfo = $scope.LawyerEducSource._data[0];
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            },
            schema: {
                model: {
                    UNDERGRADUATE_SCHOOL_ID: "UNDERGRADUATE_SCHOOL_ID",
                    UNDERGRADUATE_SCHOOL: "UNDERGRADUATE_SCHOOL",
                    UNDERGRADUATE_DEGREE: "UNDERGRADUATE_DEGREE",
                    UNDERGRADUATE_YEAR: "UNDERGRADUATE_YEAR",
                    UNDERGRADUATE_ADDITIONAL_DESC: "UNDERGRADUATE_ADDITIONAL_DESC",
                    GRADUATE1_SCHOOL_ID: "GRADUATE1_SCHOOL_ID",
                    GRADUATE1_SCHOOL: "GRADUATE1_SCHOOL",
                    GRADUATE1_DEGREE: "GRADUATE1_DEGREE",
                    GRADUATE1_YEAR: "GRADUATE1_YEAR",
                    GRADUATE1_ADDITIONAL_DESC: "GRADUATE1_ADDITIONAL_DESC",
                    GRADUATE2_SCHOOL_ID: "GRADUATE2_SCHOOL_ID",
                    GRADUATE2_SCHOOL: "GRADUATE2_SCHOOL",
                    GRADUATE2_DEGREE: "GRADUATE2_DEGREE",
                    GRADUATE2_YEAR: "GRADUATE2_YEAR",
                    GRADUATE2_ADDITIONAL_DESC: "GRADUATE2_ADDITIONAL_DESC",
                    LAW_SCHOOL_ID: "LAW_SCHOOL_ID",
                    LAW_SCHOOL: "LAW_SCHOOL",
                    LAW_DEGREE: "LAW_DEGREE",
                    LAW_YEAR: "LAW_YEAR",
                    LAW_ADDITIONAL_DESC: "LAW_ADDITIONAL_DESC",
                    OTHER_ADDITIONAL_DESC: "OTHER_ADDITIONAL_DESC"
                }
            }
        });

        $scope.listViewLayerEducInfo = e.detailRow.find(".education-details").data("kendoListView");
        console.log($scope.listViewLayerEducInfo)
        ////Attach the datasource to the detail Firm Info listview
        $scope.listViewLayerEducInfo.setDataSource($scope.LawyerEducSource);
        console.log($scope.LawyerEducSource)


        $scope.LawyerLicenseSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getLawyerLicenseInfoAPI,
                        data: inputData,
                        dataType: "json",
                        success: function (result) {
                            options.success(result);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                },
                create: function (options) {
                    if ((options.data.Trial_Ind !== true) && (options.data.APPEALS_IND !== true)) {
                        bootbox.alert({ message: $scope.Labels.LicenseTrialAppealMsg, title: $scope.Labels.LegalSolutionsSuite });
                        return;
                    }

                    $.ajax({
                        url: InsertLawyerLicenseInfoAPI,
                        cache: false,
                        dataType: "json",
                        async: false,
                        data: {
                            iEnvId: profileData.EnvId,
                            LawyerId: e.data.EmployeeId,
                            StateId: options.data.State_Name,
                            CourtCode: options.data.Jurisdiction_Type_Desc,
                            StateBarNo: "77",
                            Year: options.data.Year_Admitted,
                            TrialInd: options.data.Trial_Ind === true ? "1" : "0",
                            AppealInd: options.data.APPEALS_IND === true ? "1" : "0",
                            AddDesc: options.data.ADDITIONAL_DESC,
                            EmpId: profileData.EmployeeId
                        },
                        success: function (result) {
                            localStorageService.add("cDirty", 'false');
                            if (result == 0) {
                                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.LicenseSavedMsg);
                            }
                            else if (result == 1) {
                                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.LicenseNotSavedMsg);
                            }
                            else if (result == 2) {
                                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.LicenseRecheckMsg);
                                options.success(result);
                            }
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                    $scope.LawyerLicenseSource.read();
                },
                update: function (options) {
                    if ((options.data.Trial_Ind !== true) && (options.data.APPEALS_IND !== true)) {
                        bootbox.alert({ message: $scope.Labels.LicenseTrialAppealMsg, title: $scope.Labels.LegalSolutionsSuite });
                        return;
                    }

                    $.ajax({
                        url: UpdateLawyerLicenseInfoAPI,
                        cache: false,
                        dataType: "json",
                        async: false,
                        data: {
                            iEnvId: profileData.EnvId,
                            LicenseId: options.data.LICENSE_ID,
                            StateId: options.data.State_ID,
                            CourtCode: options.data.Court_ID,
                            StateBarNo: "77",
                            Year: options.data.Year_Admitted,
                            TrialInd: options.data.Trial_Ind === true ? "1" : "0",
                            AppealInd: options.data.APPEALS_IND === true ? "1" : "0",
                            AddDesc: options.data.ADDITIONAL_DESC,
                            EmpId: profileData.EmployeeId
                        },
                        success: function (result) {
                            localStorageService.add("cDirty", 'false');
                            if (result == 0) {
                                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.LicenseSavedMsg);
                            }
                            else if (result == 1) {
                                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.LicenseNotSavedMsg);
                            }
                            else if (result == 2) {
                                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.LicenseRecheckMsg);
                                options.success(result);
                            }
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                    $scope.LawyerLicenseSource.read();
                }
            },
            pageSize: $scope.lawyerLicensingGridOptions.pageable.pageSize,
            schema: {
                model: {
                    id: "LICENSE_ID",
                    fields: {
                        EMPLOYEE_ID: { editable: true, nullable: true },
                        State_Name: { editable: true, nullable: false },
                        Jurisdiction_Type_Desc: { editable: true, nullable: false },
                        Year_Admitted: {
                            editable: true,
                            nullable: false,
                            type: "number",
                            validation: {
                                min: 1900,
                                max: new Date().getFullYear(),
                                required: { message: $scope.Labels.LicenseAdmittedYearMsg }
                            }
                        },
                        Trial_Ind: { editable: true, nullable: true, type: "boolean" },
                        APPEALS_IND: { editable: true, nullable: true, type: "boolean" },
                        ADDITIONAL_DESC: { editable: true, nullable: true, validation: { required: { message: $scope.Labels.LicenseAddDescMsg } } }
                    }
                }
            }
        });

        $scope.lawyerLicensingGridView = e.detailRow.find(".lawyerLicensingGrid").data("kendoGrid");
        $scope.lawyerLicensingGridView.setDataSource($scope.LawyerLicenseSource);

        $scope.LawyerPracticeSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getLawyerPracticeAreaInfoAPI,
                        data: inputData,
                        dataType: "json",
                        success: function (result) {
                            options.success(result);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                },
                update: function (options) {
                    var TypeOfLawId;
                    if (parseInt(options.data.TYPE_OF_LAW_DESC) == options.data.TYPE_OF_LAW_DESC)
                        TypeOfLawId = options.data.TYPE_OF_LAW_DESC;
                    else
                        TypeOfLawId = options.data.TYPE_OF_LAW_ID;
                    if (TypeOfLawId == "") {
                        showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.PracticeAreaMsg);
                        return false;
                    }
                    $.ajax({
                        url: updateLawyerPracAreasAPI,
                        cache: false,
                        dataType: "json",
                        data: {
                            iEnvId: profileData.EnvId,
                            iEmpId: e.data.EmployeeId,
                            iTypeOfLawId: TypeOfLawId,
                            iFirmId: profileData.CompanyId,
                            dFirmPct: options.data.FIRM_PCT,
                            iNoYears: options.data.NO_OF_YEARS,
                            sProfOrgs: options.data.PROFESSIONAL_ORGANIZATIONS_DESC,
                            iLastUpdateBy: profileData.EmployeeId,
                            iPreTypeOfLawId: options.data.TYPE_OF_LAW_ID
                        },
                        success: function (result) {
                            localStorageService.add("cDirty", 'false');
                            if (result == 2) {
                                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.PracticeAreaSaveMsg);
                            }
                            else if (result == 1) {
                                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.PracticeAreaSaveMsg);
                            }
                            else {
                                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.PracticeUpdateMsg);
                                options.success(result);
                                $scope.LawyerPracticeSource.read();
                            }
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                },
                create: function (options) {
                    var TypeOfLawId = options.data.TYPE_OF_LAW_DESC;
                    if (TypeOfLawId == "") {
                        showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.PracticeAreaMsg);
                        return false;
                    }
                    $.ajax({
                        url: insertLawyerPracAreasAPI,
                        cache: false,
                        dataType: "json",
                        data: {
                            iEnvId: profileData.EnvId,
                            iEmpId: e.data.EmployeeId,
                            iTypeOfLawId: TypeOfLawId,
                            iFirmId: profileData.CompanyId,
                            dFirmPct: options.data.FIRM_PCT,
                            iNoYears: options.data.NO_OF_YEARS,
                            sProfOrgs: options.data.PROFESSIONAL_ORGANIZATIONS_DESC,
                            iLastUpdateBy: profileData.EmployeeId
                        },
                        success: function (result) {
                            localStorageService.add("cDirty", 'false');
                            if (result == 2) {
                                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.PracticeAreaSaveMsg);
                            }
                            else if (result == 1) {
                                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.PracticeAreaSaveMsg);
                            }
                            else {
                                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.PracticeSaveMsg);
                                options.success(result);
                                $scope.LawyerPracticeSource.read();
                            }
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            },
            pageSize: $scope.lawyerPracticeGridOptions.pageable.pageSize,
            schema: {
                model: {
                    id: "EMPLOYEE_ID",
                    fields: {
                        EMPLOYEE_ID: { editable: false, nullable: true },
                        TYPE_OF_LAW_DESC: { type: "string" },
                        NO_OF_YEARS: { type: "number", validation: { required: { message: $scope.Labels.NoOfYearsMsg }, min: 1 } },
                        FIRM_PCT: { type: "number", validation: { required: { message: $scope.Labels.PercentageNumberMsg }, min: 1 } },
                        PROFESSIONAL_ORGANIZATIONS_DESC: { type: "string" }
                    }
                }
            }
        });

        $scope.lawyerPracticeGridView = e.detailRow.find(".lawyerPracticeGrid").data("kendoGrid");
        $scope.lawyerPracticeGridView.setDataSource($scope.LawyerPracticeSource);

        $scope.LawyerOtherSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getLawyerOtherInfoAPI,
                        data: inputData,
                        dataType: "json",
                        success: function (result) {
                            if (result.length > 0) {
                                $scope.attorney_additional_data = result[0].attorney_additional_data;
                                $scope.attorney_additional_dataComments = result[0].attorney_additional_dataComments;
                                options.success(result);
                            }
                            else {
                                $scope.attorney_additional_data = "";
                                $scope.attorney_additional_dataComments = "";
                                options.success([{ attorney_additional_data: '', attorney_additional_dataComments: '' }]);
                            }
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            }
        });

        $scope.listViewLayerOtherInfo = e.detailRow.find(".Other-details").data("kendoListView");
        $scope.listViewLayerOtherInfo.setDataSource($scope.LawyerOtherSource);

        $scope.tabStripLawyerApp = e.detailRow.find(".Approvedtab-details").data("kendoTabStrip");
        //$scope.tabStripLawyer.bind("select", $scope.onTabSelectLawyer);

        var result = $.ajax({
            url: getLawyerApprovedRateAPI,
            data: inputData,
            dataType: "json",
            async: false,
            success: function (result) {

            },
            error: function (result) {

            }
        });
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
            pageSize: $scope.lawyerGlobalRatingGridOptions.pageable.pageSize
        });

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
            pageSize: $scope.lawyerGlobalRatingGridOptions.pageable.pageSize
        });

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
            pageSize: $scope.lawyerGlobalRatingGridOptions.pageable.pageSize
        });

        var LOBRate = $.grep(result.responseJSON, function (e) { return e.Rate_Type == "LOB_Rate"; });
        $scope.LawyerLOBRatingSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    setTimeout(function () {
                        options.success(LOBRate);
                    }, 500);
                }
            },
            pageSize: $scope.lawyerGlobalRatingGridOptions.pageable.pageSize
        });



        $scope.lawyerGlobalRatingGridView = e.detailRow.find(".lawyerGlobalRatingGrid").data("kendoGrid");
        $scope.lawyerGlobalRatingGridView.setDataSource($scope.LawyerGlobalRatingSource);

        $scope.lawyerDivisionRatingGridView = e.detailRow.find(".lawyerDivisionRatingGrid").data("kendoGrid");
        $scope.lawyerDivisionRatingGridView.setDataSource($scope.LawyerDivisionRatingSource);

        $scope.lawyerDivisionOffRatingGridView = e.detailRow.find(".lawyerDivisionOffRatingGrid").data("kendoGrid");
        $scope.lawyerDivisionOffRatingGridView.setDataSource($scope.LawyerDivisionOfficeRatingSource);

        $scope.lawyerMatterRatingGridView = e.detailRow.find(".lawyerMatterRatingGrid").data("kendoGrid");
        $scope.lawyerMatterRatingGridView.setDataSource($scope.LawyerMatterRatingSource);

        $scope.lawyerLOBRatingGridView = e.detailRow.find(".lawyerLOBRatingGrid").data("kendoGrid");
        $scope.lawyerLOBRatingGridView.setDataSource($scope.LawyerLOBRatingSource);

    };

    $scope.LawLkupGridOptions.columns = [{
        field: "LawyerName",
        title: $scope.Labels.Name
    }, {
        field: "CompanyName",
        title: $scope.Labels.FirmName01
    }, {
        field: "Rating",
        title: $scope.Labels.Rating
    }, {
        field: "OfficeName",
        title: $scope.Labels.Office
    }, {
        command:
        {
            name: "Assign",
            text: " ",
            title: "Assign",
            iconClass: "mdi mdicolor2 mdi-account mdi-18x",
            click: function (e) {
                e.preventDefault();
                // e.target is the DOM element representing the button
                var tr = $(e.target).closest("tr"); // get the current table row (tr)
                // get the data bound to the current table row
                var data = this.dataItem(tr);
                localStorageService.add("AssignedLawFirmData", data);
                window.parent.$("#dlgLawFirm").data("kendoWindow").close();
                //});
            }
        },
        width: 90
    }
    ];

    $scope.LawLkupGridOptions.dataBound = function (e) {
        commonLssService.CheckGrid('LSS Law Lookup Grid Export', 'theLawGrid');
        if ($scope.Lookup)
            this.showColumn(lassignColumn);
        else
            this.hideColumn(lassignColumn);
    }


    $scope.listViewTemplateLawyerInfo = $("#templateLawyerInfo").html();
    $scope.listViewTemplateEducation = $("#templateEducationInfo").html();
    $scope.listViewTemplateOther = $("#templaterOtherInfo").html();

    var LoadLawyerLicensedata;
    LoadLawyerLicenseDropdownDetails();

    function LoadLawyerLicenseDropdownDetails() {
        $.ajax({
            url: LoadLawyerLicenseDropDownAPI,
            data: {
                iEnvID: localStorageService.get("userProfileData").EnvId
            },
            dataType: "json",
            async: false,
            success: function (result) {
                LoadLawyerLicensedata = result;
            },
            error: function (result) {
                alert(result);
            }
        });
    }
    $scope.lawyerLicensingGridOptions.autoBind = true;
    $scope.lawyerLicensingGridOptions.columns = [
        { field: "State_Name", title: $scope.Labels.StateProvince, editor: LicenseStateComboEditor },
        { field: "Jurisdiction_Type_Desc", title: $scope.Labels.Court01, editor: LicenseCourtComboEditor },
        { field: "Year_Admitted", title: $scope.Labels.YearAdmitted },
        { field: "Trial_Ind", title: $scope.Labels.Trial, template: "#= (Trial_Ind === true ? 'Yes': 'No')#" },
        { field: "APPEALS_IND", title: $scope.Labels.Appeals, template: "#= (APPEALS_IND === true ? 'Yes': 'No')#" },
        { field: "ADDITIONAL_DESC", title: $scope.Labels.CourtyDistrictAppealsCourt },
        { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { name: "destroy", text: " " }], title: "", width: "100px", hidden: $scope.currentCompanyTypeCode === "D" }
    ];
    $scope.lawyerLicensingGridOptions.datasource = $scope.LawyerLicenseSource;

    if ($scope.currentCompanyTypeCode === 'L') {
        $scope.lawyerLicensingGridOptions.editable = {
            mode: "inline",
            confirmation: false
        };

        $scope.lawyerLicensingGridOptions.toolbar = [{ name: "create", text: $scope.Labels.AddNew }];

        $scope.lawyerLicensingGridOptions.edit = function (e) {
            $(".k-grid-cancel").unbind('click');
            $(".k-grid-cancel").bind('click', function (event) {
                localStorageService.add("cDirty", 'false');
                if (localStorageService.get("cDirty") == 'true') {
                    event.preventDefault();
                    event.stopPropagation();
                    bootbox.dialog({
                        message: "Are you sure you want to leave?",
                        title: "Legal Solutions Suite",
                        buttons: {
                            Yes: {
                                label: CommonLabels.Yes,
                                callback: function () {
                                    localStorageService.add("cDirty", 'false');
                                    $(".k-grid-cancel").click();
                                }
                            },
                            No: {
                                label: CommonLabels.No,
                                callback: function () {
                                    localStorageService.add("cDirty", 'true');
                                }
                            }
                        }
                    });
                }
            });
        }

        $scope.lawyerLicensingGridOptions.remove = function (e) {
            if (e !== undefined)
                e.preventDefault();

            bootbox.dialog({
                message: $scope.Labels.LicenseRemoveMsg,
                title: $scope.Labels.LegalSolutionsSuite,
                buttons: {
                    Yes: {
                        label: "Yes",
                        callback: function () {
                            $.ajax({
                                url: DeleteLawyerLicenseInfoAPI,
                                cache: false,
                                dataType: "json",
                                async: false,
                                data: {
                                    iEnvId: profileData.EnvId,
                                    LicenseId: e.model.LICENSE_ID,
                                },
                                success: function (result) {
                                    $scope.LawyerLicenseSource.read();
                                },
                                error: function (result) {
                                    alert(result);
                                }
                            });
                        }
                    },
                    NO: {
                        label: "No",
                        callback: function () {
                            $scope.LawyerLicenseSource.read();
                        }
                    }
                }
            });
            $scope.LawyerLicenseSource.read();
        }
    }

    function LicenseStateComboEditor(container, options) {
        if (options.model.LICENSE_ID !== "") {
            $('<input name="State_Name" id="State_Name" required data-required-msg="State/Province is required!" disabled data-text-field="State" data-value-field="StateId" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoComboBox({
                autoBind: true,
                dataTextField: "State",
                dataValueField: "StateId",
                dataSource: LoadLawyerLicensedata.StateList.lstStates,
                placeholder: "Select an item..."
            });
        }
        else {
            $('<input name="State_Name" id="State_Name"  required data-required-msg="State/Province is required!" data-text-field="State" data-value-field="StateId" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoComboBox({
                autoBind: true,
                dataTextField: "State",
                dataValueField: "StateId",
                dataSource: LoadLawyerLicensedata.StateList.lstStates,
                placeholder: "Select an item..."
            });
        }
    }

    function LicenseCourtComboEditor(container, options) {
        if (options.model.LICENSE_ID !== "") {
            $('<input name="CaseTypeDesc"   required data-required-msg="Court is required!" disabled data-text-field="Name" data-value-field="Code" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoComboBox({
                autoBind: true,
                dataTextField: "Name",
                dataValueField: "Code",
                dataSource: LoadLawyerLicensedata.CourtList.lstCourts,
                placeholder: "Select an item..."
            });
        }
        else {
            $('<input name="CaseTypeDesc" required data-required-msg="Court is required!" data-text-field="Name" data-value-field="Code" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoComboBox({
                autoBind: true,
                dataTextField: "Name",
                dataValueField: "Code",
                dataSource: LoadLawyerLicensedata.CourtList.lstCourts,
                placeholder: "Select an item..."
            });
        }
    }

    function LicenseYearEditor(container, options) {
        $('<input required data-required-msg="Admitted Year is required!" name ="Year_Admitted" data-text-field="' + options.field + '" data-value-field="' + options.field + '" data-bind="value:' + options.field + '" data-format="' + options.format + '"/>')
        .appendTo(container)
        .kendoDatePicker({
            start: "decade",
            depth: "decade"
        });
    }

    $scope.lawyerPracticeGridOptions.autoBind = true;
    $scope.lawyerPracticeGridOptions.columns = [
        { field: "TYPE_OF_LAW_DESC", title: $scope.Labels.PracticeArea, editor: PracticeDropDownEditor },
        { field: "NO_OF_YEARS", title: $scope.Labels.NoofYears },
        { field: "FIRM_PCT", title: $scope.Labels.Percentofpractice },
        { field: "PROFESSIONAL_ORGANIZATIONS_DESC", title: $scope.Labels.ProfessionalOrgs },
        { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { name: "destroy", text: " " }], title: "", width: "100px", hidden: $scope.currentCompanyTypeCode === "D" }
    ];

    $scope.lawyerPracticeGridOptions.datasource = $scope.LawyerPracticeSource;

    $scope.lawyerPracticeGridOptions.edit = function (e) {

        $(".k-grid-cancel").unbind('click');
        $(".k-grid-cancel").bind('click', function (event) {
            localStorageService.add("cDirty", 'false');
            if (localStorageService.get("cDirty") == 'true') {
                event.preventDefault();
                event.stopPropagation();
                bootbox.dialog({
                    message: "Are you sure you want to leave?",
                    title: "Legal Solutions Suite",
                    buttons: {
                        Yes: {
                            label: CommonLabels.Yes,
                            callback: function () {
                                localStorageService.add("cDirty", 'false');
                                $(".k-grid-cancel").click();
                            }
                        },
                        No: {
                            label: CommonLabels.No,
                            callback: function () {
                                localStorageService.add("cDirty", 'true');
                            }
                        }
                    }
                });
            }
        });
    }

    $scope.lawyerPracticeGridOptions.remove = function (e) {
        if (e !== undefined)
            e.preventDefault();

        bootbox.dialog({
            message: $scope.Labels.PracticeDeleteMsg,
            title: $scope.Labels.LegalSolutionsSuite,
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        $.ajax({
                            url: deleteLawyerPracticeAreaAPI,
                            cache: false,
                            dataType: "json",
                            data: {
                                iEnvId: profileData.EnvId,
                                iEmpId: e.model.EMPLOYEE_ID,
                                iPracticeId: e.model.TYPE_OF_LAW_ID
                            },
                            success: function (result) {
                                $scope.LawyerPracticeSource.read();
                            }
                        });
                    }
                },
                NO: {
                    label: "No"
                }
            }
        });
        $scope.LawyerPracticeSource.read();
    }

    if ($scope.currentCompanyTypeCode === 'L') {
        $scope.lawyerPracticeGridOptions.editable = {
            mode: "inline",
            confirmation: false
        };
        $scope.lawyerPracticeGridOptions.toolbar = [{ name: "create", text: $scope.Labels.AddNew }];
    }

    function NoofYearsEditor(container, options) {
        $('<input type="number" name="' + options.field + '"/>')
            .appendTo(container)
    }


    function PracticeDropDownEditor(container, options) {
        $('<input name="TYPE_OF_LAW_DESC" id="TYPE_OF_LAW_ID" required data-required-msg="Parctice Area is required!" data-text-field="Description" data-value-field="Id" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoComboBox({
                autoBind: true,
                dataTextField: "Description",
                dataValueField: "Id",
                dataSource: $scope.SearchLawPracticeTypeDataSource,
                placeholder: "Select an item..."
            });
    }

    $scope.lawyerGlobalRatingGridOptions.autoBind = true;
    $scope.lawyerGlobalRatingGridOptions.selectable = true;
    $scope.lawyerGlobalRatingGridOptions.columns = [
        { field: "Rate", title: $scope.Labels.Rate_AR, template: "#= kendo.toString(Rate, 'c0') #" },
        { field: "Effective_Dt", title: $scope.Labels.EffectiveDate, template: "#= kendo.toString(kendo.parseDate(Effective_Dt, 'yyyy-MM-dd'), 'MM/dd/yyyy') #" }];
    $scope.lawyerGlobalRatingGridOptions.datasource = $scope.LawyerGlobalRatingSource;



    $scope.lawyerDivisionRatingGridOptions = function (dataItem) {
        var lawyerDivisionRatingGridOpt = jQuery.extend({}, commonLssService.lssGridConfig('LSS Lawyer Div Ratings Grid Export', 'lawyerDivisionRatingGrid'));

        lawyerDivisionRatingGridOpt.autoBind = true;
        lawyerDivisionRatingGridOpt.selectable = true;
        lawyerDivisionRatingGridOpt.columns = [
            { field: "Division", title: $scope.Labels.Division_AR },
            { field: "Rate", title: $scope.Labels.Rate_AR, template: "#= kendo.toString(Rate, 'c0') #" },
            { field: "Effective_Dt", title: $scope.Labels.EffectiveDate, template: "#= kendo.toString(kendo.parseDate(Effective_Dt, 'yyyy-MM-dd'), 'MM/dd/yyyy') #" }
        ];
        lawyerDivisionRatingGridOpt.dataSource = $scope.LawyerDivisionRatingSource;

        return lawyerDivisionRatingGridOpt;

    };

    $scope.lawyerDivisionOffRatingGridOptions = function (dataItem) {
        var lawyerDivisionOffRatingGridOpt = jQuery.extend({}, commonLssService.lssGridConfig('LSS Lawyer Div Off Ratings Grid Export', 'lawyerDivisionOffRatingGrid'));
        lawyerDivisionOffRatingGridOpt.autoBind = true;
        lawyerDivisionOffRatingGridOpt.selectable = true;
        lawyerDivisionOffRatingGridOpt.columns = [
                { field: "Division", title: $scope.Labels.Division_AR },
                { field: "Division_Office", title: $scope.Labels.DivisionOffice_AR },
                { field: "Rate", title: $scope.Labels.Rate_AR, template: "#= kendo.toString(Rate, 'c0') #" },
                { field: "Effective_Dt", title: $scope.Labels.EffectiveDate, template: "#= kendo.toString(kendo.parseDate(Effective_Dt, 'yyyy-MM-dd'), 'MM/dd/yyyy') #" }
        ];
        lawyerDivisionOffRatingGridOpt.dataSource = $scope.LawyerDivisionOfficeRatingSource;

        return lawyerDivisionOffRatingGridOpt;

    };

    $scope.lawyerMatterRatingGridOptions = function (dataItem) {

        var lawyerMatterRatingGridOpt = jQuery.extend({}, commonLssService.lssGridConfig('LSS Lawyer Matter Rating Grid Export', 'lawyerMatterRatingGrid'));
        lawyerMatterRatingGridOpt.autoBind = true;
        lawyerMatterRatingGridOpt.selectable = true;
        lawyerMatterRatingGridOpt.columns = [
            { field: "Matter_Name", title: $scope.Labels.MatterName },
            {
                field: "Rate", title: $scope.Labels.Rate_AR,
                attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }, template: "#= kendo.toString(Rate, 'n2') #"
            },
            { field: "Effective_Dt", title: $scope.Labels.EffectiveDate, template: "#= kendo.toString(kendo.parseDate(Effective_Dt, 'yyyy-MM-dd'), 'MM/dd/yyyy') #" }
        ];
        lawyerMatterRatingGridOpt.dataSource = $scope.LawyerMatterRatingSource;

        return lawyerMatterRatingGridOpt;
    };

    $scope.lawyerLOBRatingGridOptions = function (dataItem) {

        var lawyerLOBRatingGridOpt = jQuery.extend({}, commonLssService.lssGridConfig('LSS Lawyer LOB Rating Grid Export', 'lawyerLOBRatingGrid'));
        lawyerLOBRatingGridOpt.autoBind = true;
        lawyerLOBRatingGridOpt.selectable = true;
        lawyerLOBRatingGridOpt.columns = [
            { field: "LOB_Code", title: $scope.Labels.LineOfBuisnessCD },
            { field: "LOB", title: $scope.Labels.LineofBusiness },
            {
                field: "Rate", title: $scope.Labels.Rate_AR,
                attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }, template: "#= kendo.toString(Rate, 'n2') #"
            },
            { field: "Effective_Dt", title: $scope.Labels.EffectiveDate, template: "#= kendo.toString(kendo.parseDate(Effective_Dt, 'yyyy-MM-dd'), 'MM/dd/yyyy') #" }
        ];
        lawyerLOBRatingGridOpt.dataSource = $scope.LawyerLOBRatingSource;

        return lawyerLOBRatingGridOpt;
    };


    $scope.lawyerPerRatingGridOptions = function (dataItem) {

        lawyerPerRatingGridOpt.autoBind = true;
        lawyerPerRatingGridOpt.selectable = true;
        lawyerPerRatingGridOpt.columns = [
            { field: "MatterName", title: $scope.Labels.MatterName },
            {
                field: "MatterId", title: $scope.Labels.MatterId,
                attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }
            },
            { field: "CaseTypeDesc", title: $scope.Labels.CaseType },
            { field: "ClaimHandler", title: $scope.Labels.ClaimHandler },
            { field: "Composite_Rating", title: $scope.Labels.Rating }
        ];
        lawyerPerRatingGridOpt.dataSource = $scope.LawyerPerRatingInfoSource;

        return lawyerPerRatingGridOpt;
    };

    $scope.listViewTemplateFirmInfo = $("#templateFirmInfo").html();
    $scope.listViewTemplatePerformance = $("#templatePerformance").html();
    $scope.listViewTemplateFirmPracticeArea = $("#templatePracticeArea").html();
    $scope.listViewTemplateTKRates = $("#templateTKRates").html();

    $scope.FirmLkupGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Firm Lookup Grid Export', 'theFirmGrid'));
    $scope.FirmLkupGridOptions.dataSource = {
        transport: {
            read: {
                url: getLkUpSearchResultsForFirmAPI,
                type: 'POST',
                contentType: "application/json",
                dataType: "json",
                cache: false,
            },
            parameterMap: function (data, type) {

                $scope.gridData = $scope.takeGridData();
                return JSON.stringify($scope.gridData);
            }
        },
        pageSize: $scope.FirmLkupGridOptions.pageable.pageSize,
        schema: {
            model: {
                fields: {
                    CompanyName: { type: "string" },
                    OfficeName: { type: "string" },
                    OfficeId: { type: "number" },
                    Rating: { type: "number" },
                    Avg_Hourly_Rate: { type: "number" },
                    Avg_Ptr_Rate: { type: "number" },
                    Avg_Assoc_Rate: { type: "number" },
                    Avg_Para_Rate: { type: "number" },
                    EBill: { type: "string" },
                    CaseMngmnt: { type: "string" },
                    DonotUse: { type: "string" }
                }
            }
        }
    };
    $scope.LawLkupGridOptions.autoBind = false;
    $scope.FirmLkupGridOptions.detailExpand = function (e) {
        if ($scope.expandedRow != null && $scope.expandedRow[0] != e.masterRow[0]) {
            $scope.theFirmGrid.collapseRow($scope.expandedRow);
        }
        $scope.expandedRow = e.masterRow;
        $scope.PracticeCompanyName = e.sender.dataItem($scope.expandedRow).CompanyName;
    };
    $scope.FirmLkupGridOptions.detailInit = function (e) {
        $scope.lfOfficeId = e.data.OfficeId;
        var gridElement = $("#theFirmGrid");
        $scope.tabStripLaw = e.detailRow.find(".tab-details").data("kendoTabStrip");
        $scope.tabStripLaw.bind("select", $scope.onTabSelect);

        var inputData = {
            iEnvId: localStorageService.get("userProfileData").EnvId,
            iFirmId: e.data.CompanyId
        };

        localStorageService.add("FirmId", e.data.CompanyId);
        $scope.lawfirmDetailCompanySource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getLawFrmProfileInfoAPI,
                        data: inputData,
                        async: false,
                        dataType: "json",
                        success: function (result) {
                            options.success(result.LawFirmInfoVM);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            }
        });

        $scope.lawfirmOfficeListViewSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getLawFrmProfileInfoAPI,
                        data: inputData,
                        dataType: "json",
                        async: false,
                        success: function (result) {
                            if (result.LawFirmPerRatingVM.length > 0) {
                                var CumRating = 0;
                                var MCount = 0;
                                for (var i = 0; i < result.LawFirmPerRatingVM.length; i++) {
                                    if (result.LawFirmPerRatingVM[i].TempId > 0) {
                                        CumRating = CumRating.valueOf() + result.LawFirmPerRatingVM[i]["AverageRatingCaseType"].valueOf() * result.LawFirmPerRatingVM[i]["MatterCount"].valueOf();
                                        MCount = MCount + parseFloat(result.LawFirmPerRatingVM[i]["MatterCount"]);
                                    }
                                }
                                options.success([{ OfficeName: "", CumRating: CumRating, TotalMatterCount: MCount }]);
                            }
                            else {
                                options.success([{ OfficeName: "", CumRating: 0, TotalMatterCount: 0 }]);
                            }
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                },
                batch: true,
                schema: {
                    model: {
                        fields: {
                            OfficeName: { type: "string" },
                            CumRating: { type: "decimal" },
                            TotalMatterCount: { type: "number" }
                        }
                    }
                }
            }
        });

        $scope.listViewFirmInfo = e.detailRow.find(".firmInfo-details").data("kendoListView");
        ////Attach the datasource to the detail Firm Info listview
        $scope.listViewFirmInfo.setDataSource($scope.lawfirmDetailCompanySource);

        $scope.listViewPerRating = e.detailRow.find(".performance-details").data("kendoListView");
        ////Attach the datasource to the detail performance rating listview
        $scope.listViewPerRating.setDataSource($scope.lawfirmOfficeListViewSource);

        $scope.FirmProfCategoriesSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    lssAPIFactory.lssAPIConnect('GET', getFirmProfCategoriesAPI,
                        {
                            iEnvId: localStorageService.get("userProfileData").EnvId,
                            FirmId: localStorageService.get("FirmId")
                        })
                        .success(function (result) {
                            if (result.length > 0) {
                                options.success(result);
                            }
                            else {
                                options.success([{ Partners_NBR: 0, Counsel_NBR: 0, Associates_NBR: 0, ParaLegals_NBR: 0, Total_Prof_NBR: 0 }]);
                            }
                        })
                        .error(function (result) {
                            options.error(result);
                        });
                }
            }
        });

        $scope.listViewFirmPracticeArea = e.detailRow.find(".FirmPracticeArea").data("kendoListView");
        $scope.listViewFirmPracticeArea.setDataSource($scope.FirmProfCategoriesSource);

        $scope.FirmPracticeAreaGridSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    lssAPIFactory.lssAPIConnect('GET', getFirmPracticeAreaAPI,
                        {
                            iEnvId: localStorageService.get("userProfileData").EnvId,
                            FirmId: localStorageService.get("FirmId"),
                            EmpId: localStorageService.get("userProfileData").EmployeeId
                        })
                        .success(function (result) {
                            options.success(result);
                        })
                        .error(function (result) {
                            options.error(result);
                        });
                }, create: function (options) {
                    preventActionFirmPrac = false;
                    var PrimaryContact = parseInt($("#lblContact").val() == "" ? 0 : $("#lblContact").val())
                    $.ajax({
                        url: InsertFirmPracAreaAPI,
                        cache: false,
                        dataType: "json",
                        async: false,
                        data: {
                            iEnvId: localStorageService.get("userProfileData").EnvId,
                            iFirmId: localStorageService.get("FirmId"),
                            itypeOfLawId: parseInt(options.data.TYPE_OF_LAW_DESC),
                            firmPct: parseInt(options.data.FIRM_PCT),
                            iPContact: PrimaryContact,
                            lastUpdatedBy: localStorageService.get("userProfileData").EmployeeId
                        },
                        success: function (result) {
                            localStorageService.add("cDirty", 'false');
                            if (result == 0) {
                                $scope.FirmPracticeAreaGridSource.read();
                            }
                            else if (result == 1) {
                                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.FrmPracValidMsg);
                            }
                            else if (result == 2) {
                                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.MainGrdMsg);
                            }
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                },
                update: function (options) {
                    var profileData = localStorageService.get("userProfileData");
                    preventActionFirmPrac = false;
                    var TypeOfLawFirmID = parseInt($("#TYPE_OF_LAW_ID").data("kendoComboBox").value());
                    var PrimaryContact = parseInt($("#lblContact").val() == "" ? 0 : $("#lblContact").val())
                    $.ajax({
                        url: UpdateFirmPracAreaAPI,
                        cache: false,
                        dataType: "json",
                        async: false,
                        data: {
                            iEnvId: profileData.EnvId,
                            iFirmId: localStorageService.get("FirmId"),
                            itypeOfLawId: parseInt(options.data.TYPE_OF_LAW_ID),//options.data.TYPE_OF_LAW_ID,
                            firmPct: parseInt(options.data.FIRM_PCT),//35.00,//options.data.FIRM_PCT,
                            iPContact: PrimaryContact,
                            lastUpdatedBy: profileData.EmployeeId
                        },
                        success: function (result) {
                            localStorageService.add("cDirty", 'false');
                            if (result == 0) {
                                $scope.FirmPracticeAreaGridSource.read();
                            }
                            else if (result == 1) {
                                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.FrmPracValidMsg);
                            }
                            else if (result == 2) {
                                showLssMessage($scope.Labels.LegalSolutionsSuite, $scope.Labels.MainGrdMsg);
                            }
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            },
            pageSize: $scope.FirmPracticeGridOptions.pageable.pageSize,
            schema: {
                model: {
                    id: "TYPE_OF_LAW_ID",
                    fields: {
                        TYPE_OF_LAW_DESC: { type: "string" },
                        FIRM_PCT: { type: "number", validation: { required: { message: $scope.Labels.FrmPracReqMsg }, min: 1 } }
                    }
                }
            },
            requestStart: function (e) { //prevent grid navigation
                if (preventActionFirmPrac) {
                    e.preventDefault();
                }
            }
        });

        $scope.firmPracticeAreaGridView = e.detailRow.find(".firmPracticeGrid").data("kendoGrid");
        $scope.firmPracticeAreaGridView.setDataSource($scope.FirmPracticeAreaGridSource);

        $scope.lawfirmOfficeInfoSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getLawFrmProfileInfoAPI,
                        data: inputData,
                        dataType: "json",
                        async: false,
                        success: function (result) {
                            setTimeout(function () {
                                options.success(result.LawFirmOfficeInfoVM);
                            }, 500);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            },
            pageSize: 5,
            schema: {
                model: {
                    fields: {
                        OfficeName: { type: "string" }
                    }
                }
            }
        });

        e.detailRow.find(".OffInfoGrid").data("kendoGrid").setDataSource(new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getLawFrmProfileInfoAPI,
                        data: inputData,
                        dataType: "json",
                        async: false,
                        success: function (result) {
                            setTimeout(function () {
                                options.success(result.LawFirmOfficeInfoVM);
                            }, 500);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            },
            pageSize: 5,
            schema: {
                model: {
                    fields: {
                        OfficeName: { type: "string" }
                    }
                }
            }
        }));


        $scope.lawFirmCaseRatingSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getLawFrmProfileInfoAPI,
                        data: inputData,
                        dataType: "json",
                        async: false,
                        success: function (result) {
                            setTimeout(function () {
                                options.success(result.LawFirmCaseRatingVM);
                            }, 500);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            },
            pageSize: 50
            //serverPaging: true

        });

        e.detailRow.find(".CaseRatingGrid").data("kendoGrid").setDataSource(new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getLawFrmProfileInfoAPI,
                        data: inputData,
                        dataType: "json",
                        async: false,
                        success: function (result) {
                            setTimeout(function () {
                                options.success(result.LawFirmCaseRatingVM);
                            }, 500);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            },
            pageSize: 5,
            schema: {
                model: {
                    fields: {
                        OfficeName: { type: "string" }
                    }
                }
            }
        }));
        $scope.lawFirmclientreferenceSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getLawFrmProfileInfoAPI,
                        data: inputData,
                        dataType: "json",
                        async: false,
                        success: function (result) {
                            setTimeout(function () {
                                options.success(result.LawFirmClientReferenceVM);
                            }, 500);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            },
            pageSize: 50
            //serverPaging: true
        });
        e.detailRow.find(".ClientReferenceGrid").data("kendoGrid").setDataSource(new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getLawFrmProfileInfoAPI,
                        data: inputData,
                        dataType: "json",
                        async: false,
                        success: function (result) {
                            setTimeout(function () {
                                options.success(result.LawFirmClientReferenceVM);
                            }, 500);
                            if ($scope.ClientReferenc == "1") {
                                e.detailRow.find("#btnAdd").show();
                                e.detailRow.find("#btnAdd").click(function ()
                                { e.detailRow.find("#divaddclientRefrences").show() });
                                e.detailRow.find("#btnCancel").click(function () {
                                    e.detailRow.find("#divaddclientRefrences").hide();
                                    $scope.CancelContact();
                                })
                                e.detailRow.find("#btnsubmit").click(function () {
                                    $scope.SubmitContact();
                                })
                                e.detailRow.find("#txtCompanyName").change(function () {
                                    $scope.ClientReferencValidate();
                                });
                                e.detailRow.find("#WorksComboBox").change(function () {
                                    $scope.ClientReferencValidate();
                                });
                                e.detailRow.find("#txtcontact").change(function () {
                                    $scope.ClientReferencValidate();
                                });
                            }
                            else {
                                e.detailRow.find("#btnAdd").hide();
                            }
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            },
            pageSize: 5,
            schema: {
                model: {
                    fields: {
                        Company: {
                            type: "string",
                            validation: {
                                required: true,
                                Company: function (input) {
                                    if (input.is("[name='txtCompanyName']") && input[0].value === "") {
                                        input.attr("data-Company-msg", "Selection required");
                                        return false;
                                    }

                                    return true;
                                }
                            }
                        }
                    }
                }
            }
        }));

        $scope.lawfirmPerRatingSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getLawFrmProfileInfoAPI,
                        data: inputData,
                        dataType: "json",
                        async: false,
                        success: function (result) {
                            setTimeout(function () {
                                var PerRatingRes = [];
                                for (var i = 0; i < result.LawFirmPerRatingVM.length; i++) {
                                    if (result.LawFirmPerRatingVM[i].TempId > 0) {
                                        PerRatingRes.push(result.LawFirmPerRatingVM[i]);
                                    }
                                }
                                options.success(PerRatingRes);
                                options.success(PerRatingRes);
                            }, 500);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            },
            pageSize: 5,
            schema: {
                model: {
                    fields: {
                        FirmId: { type: "number" },
                        CaseTypeId: { type: "number" },
                        CaseTypeCode: { type: "string" },
                        CaseTypeDesc: { type: "string" },
                        MatterCount: { type: "string" },
                        AverageRatingCaseType: { type: "string" },
                        LeadAttorney: { type: "string" },
                        ClaimRepName: { type: "string" }
                    }
                }
            }
        });

        $scope.lvPerRatingGrid = e.detailRow.find(".PerRatingGrid").data("kendoGrid");
        $scope.lvPerRatingGrid.setDataSource($scope.lawfirmPerRatingSource);

        $scope.FirmOfficeSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getFirmOfficesAPI,
                        data: inputData,
                        dataType: "json",
                        async: false,
                        success: function (result) {
                            options.success(result);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            },
            pageSize: 5,
            schema: {
                model: {
                    fields: {
                        OfficeId: { type: "number" },
                        OfficeName: { type: "string" },
                    }
                }
            }
        });

        $scope.LawFirmTKSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getTKCompositeRateAPI,
                        data: {
                            iEnvId: localStorageService.get("userProfileData").EnvId,
                            FirmOffId: $scope.lfOfficeId
                        },
                        dataType: "json",
                        async: false,
                        success: function (result) {
                            options.success(result);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            },
            pageSize: 5,
            schema: {
                model: {
                    fields: {
                        OfficeId: { type: "number" }
                    }
                }
            }
        });

        $scope.TKCompositeRateSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getTKCompositeRateAPI,
                        data: {
                            iEnvId: localStorageService.get("userProfileData").EnvId,
                            FirmOffId: $scope.lfOfficeId
                        },
                        dataType: "json",
                        async: false,
                        success: function (result) {
                            e.detailRow.find("#tkCompositeRate").val(result[0].CompositeRate);
                            options.error(result);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            },
            pageSize: 5,
            schema: {
                model: {
                    fields: {
                        OfficeId: { type: "number" },
                        CompositeRate: { type: "string" },
                    }
                }
            }
        });
        $scope.lvTKrateDtails = e.detailRow.find(".TKrate-details").data("kendoListView");
        ////Attach the datasource to the detail TK rate listview
        $scope.lvTKrateDtails.setDataSource($scope.LawFirmTKSource);
        
        var lfOfficeCtrl = e.detailRow.find("#LawFirmOfficeComboBox").data("kendoComboBox");
        lfOfficeCtrl.value($scope.lfOfficeId);
        $scope.TKCompositeRateSource.read();

        $scope.tkRateSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getTKRatesAPI,
                        data: {
                            iEnvId: localStorageService.get("userProfileData").EnvId,
                            FirmOffId: $scope.lfOfficeId
                        },
                        dataType: "json",
                        async: false,
                        success: function (result) {
                            options.success(result);

                        },
                        error: function (result) {
                            options.success(result);
                        }
                    });
                }
            },
            pageSize: 5,
            schema: {
                model: {
                    fields: {
                        OfficeId: { type: "number" },
                        TimeKeeperCatCD: { type: "string" },
                        AvgHourlyRate: { type: "decimal" }
                    }
                }
            }
        });
        $scope.gridTKRateGrid = e.detailRow.find(".TKRateGrid").data("kendoGrid");

        $scope.gridTKRateGrid.setDataSource($scope.tkRateSource);

        $scope.tkTKDetailsSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getTKDetailByOfficeAPI,
                        data: {
                            iEnvId: localStorageService.get("userProfileData").EnvId,
                            sOfficeId: $scope.lfOfficeId
                        },
                        dataType: "json",
                        async: false,
                        success: function (result) {
                            options.success(result);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            },
            pageSize: 5,
            schema: {
                model: {
                    fields: {
                        rowNumber: { type: "number" },
                        DivisionName: { type: "string" },
                        OfficeName: { type: "string" },
                        LineOfBusinessCd: { type: "string" },
                        EmpName: { type: "string" },
                        TKInitials: { type: "string" },
                        HourlyRate: { type: "decimal" },
                        EffectiveDate: { type: "string" },


                    }
                }
            }
        });

        $scope.gridTKDetailsGrid = e.detailRow.find(".TKDetailsGrid").data("kendoGrid");

        $scope.gridTKDetailsGrid.setDataSource($scope.tkTKDetailsSource);


        e.detailRow.find("#LawFirmOfficeComboBox").change(function () {
            $scope.lfOfficeId = e.detailRow.find("#LawFirmOfficeComboBox").data("kendoComboBox").value();
            $scope.TKCompositeRateSource.read();
            $scope.tkRateSource.read();
            $scope.tkTKDetailsSource.read();
        });

    };

    $scope.FirmLkupGridOptions.columns = [{
        field: "CompanyName",
        title: $scope.Labels.FirmName01,
        attributes: { "class": "#=DonotUse == 'Y' ? 'lfred' : 'lfblue' #" }

    }, {
        field: "OfficeName",
        title: $scope.Labels.Office
    }, {
        field: "Rating",
        title: $scope.Labels.Rating,
        attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" },
        format: "{0:n2}"
    }, {
        field: "CompHrlyRate",
        title: $scope.Labels.AvgHourlyRate,
        attributes: { "class": "textalignright" }, headerAttributes: {
            "class": "textalignright"
        }, format: "{0:n2}"
    }, {
        field: "Avg_Ptr_Rate",
        title: $scope.Labels.PTRAvgRate,
        attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" },
        format: "{0:n2}"
    }, {
        field: "Avg_Assoc_Rate",
        title: $scope.Labels.ASSOCAvgRate,
        attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" },
        format: "{0:n2}"
    }, {
        field: "Avg_Para_Rate",
        title: $scope.Labels.PARAAvgRate,
        attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" },
        format: "{0:n2}"
    }, {
        field: "EBill",
        title: $scope.Labels.EBilling
    }, {
        field: "CaseMngmnt",
        title: $scope.Labels.CaseManagement
    }, {
        command:
        {
            name: "Assign",
            text: " ",
            title: "Assign",
            iconClass: "mdi mdicolor2 mdi-account mdi-18x",
            className: "k-state-disabled",
            click: function (e) {
                e.preventDefault();
                // e.target is the DOM element representing the button
                var tr = $(e.target).closest("tr"); // get the current table row (tr)
                // get the data bound to the current table row
                var data = this.dataItem(tr);

                if (data.DonotUse != 'Y') {
                    $.ajax({
                        url: CheckFirmTypeForVPApprovalAPI,
                        async: false,
                        data: {
                            iEnvId: localStorageService.get("userProfileData").EnvId,
                            firmID: data.CompanyId,
                            DivisionID: $scope.DivisionId

                        },
                        dataType: "json",
                        success: function (result) {
                            if (result == "True") {

                                localStorageService.add("AssignedLawFirmDatatemp", data);

                                //var _url = returnAppUrl(true) + "?popup=/Tools/LawFirmLookup/CollegeLookup/POPUP," + Type + "," + Role;
                                var _url = returnAppUrl(true) + "/Views/Tools/LawFirmLookup/VPApproval.html?popup=true";
                                //showInModalWindow($("#dlgCollege"), "School Details", _url, $(window).width() - 800 + "px", $(window).height() - 120 + "px", null, OnCollegeClose);
                                commonLssService.showInModalWindow($("#dlgVPApproval"), $scope.dlgVPApproval, "VP Approval Details", _url, $(window).width() - 600 + "px", $(window).height() - 600 + "px", null, $scope.OnVPApprovalClose);

                            }
                            else {
                                data.VPApproverID = 0;
                                data.VPApprovalDate = null;
                                localStorageService.add("AssignedLawFirmData", data);
                                window.parent.$("#dlgLawFirm").data("kendoWindow").close();
                            }

                        }
                    });

                }

            }
        },
        width: 90
    }
    ];


    $scope.TKRateGridOptions = function (lfOffId) {
        var gridTKRate = jQuery.extend({}, commonLssService.lssGridConfig('LSS TK Rate Grid Export', 'TKRateGrid' + lfOffId));
        $scope.lfOfficeId = lfOffId;
        gridTKRate.columns = [
                    { field: "TimeKeeperCatCD", title: $scope.Labels.TKCategories, template: "#:TimeKeeperCatCD#" },
                    { field: "AvgHourlyRate", title: $scope.Labels.AvgHourlyRate, template: "#= kendo.toString(AvgHourlyRate, 'n2') #" }];

        return gridTKRate;
    }

    $scope.TKDetailsGridOptions = function (lfOffId) {
        $scope.lfOfficeId = lfOffId;
        var gridTKDetailsRate = jQuery.extend({}, commonLssService.lssGridConfig('LSS TK Details Grid Export', 'TKDetailsGrid' + lfOffId));

        gridTKDetailsRate.dataBinding = function () { record = (this.dataSource.page() - 1) * this.dataSource.pageSize(); }
        gridTKDetailsRate.columns = [{ title: "#", template: "#= ++record #", width: 100 },
         {
             field: "DivisionName",
             title: $scope.Labels.grdDivision,
         }, {
             field: "OfficeName",
             title: $scope.Labels.grdDivisionOffice,
             minScreenWidth: mobileWidth
         }, {
             field: "LineOfBusinessCd",
             title: $scope.Labels.grdLOBCd,
             minScreenWidth: tabletWidth
         }, {
             field: "EmpName",
             title: $scope.Labels.grdEmployeeName,
             minScreenWidth: tabletWidth
         }, {
             field: "TKInitials",
             title: $scope.Labels.grdTKInitials,
             minScreenWidth: tabletWidth
         }, {
             field: "HourlyRate",
             title: $scope.Labels.grdHourlyRate,
             attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" },
             minScreenWidth: tabletWidth,
             format: "{0:n2}"
         }, {
             field: "EffectiveDate",
             title: $scope.Labels.grdEffectiveDate,
             template: "#= kendo.toString(kendo.parseDate(EffectiveDate, 'yyyy-MM-dd'), 'yyyy/MM/dd' ) #",
             minScreenWidth: tabletWidth
         }];

        return gridTKDetailsRate;
    }

    $scope.OnVPApprovalClose = function () {

        if (localStorageService.get("VPPopUpCancelClick") != "True")
            window.parent.$("#dlgLawFirm").data("kendoWindow").close();

    }
    $scope.FirmLkupGridOptions.dataBound = function (e) {
        commonLssService.CheckGrid('LSS Firm Lookup Grid Export', 'theFirmGrid');
        if ($scope.Lookup) {
            this.showColumn(fassignColumn);
            this.hideColumn(4);
            this.hideColumn(5);
            this.hideColumn(6);
            this.hideColumn(7);
            this.hideColumn(8);
        }
        else {
            this.hideColumn(fassignColumn);
            this.hideColumn(3);
        }

        $('#theFirmGrid').find(".k-grid-Assign").each(function (index) {
            var data = $('#theFirmGrid').data('kendoGrid').dataItem($(this).closest("tr"));
            if (data != 'undefined' && data.DonotUse != 'Y')
                $(this).removeClass('k-state-disabled');
        });
    }
    function FirmPracticeDropDownEditor(container, options) {
        $('<input name="TYPE_OF_LAW_DESC" id="TYPE_OF_LAW_ID" required data-required-msg="' + $scope.Labels.FrmPracAreaValidMsg + '" data-text-field="Description" data-value-field="Id" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoComboBox({
                autoBind: true,
                dataTextField: "Description",
                dataValueField: "Id",
                dataSource: $scope.SearchLawPracticeTypeDataSource,
                placeholder: "Select an item...",
                enable: options.model.TYPE_OF_LAW_ID == ''
            });
        var tooltipElement = $('<span class="k-invalid-msg" data-for="' + options.field + '"></span>');
        tooltipElement.appendTo(container);
    }
    //Firm PracticeAreaOptions
    $scope.FirmPracticeGridOptions.autoBind = true;
    $scope.FirmPracticeGridOptions.columns = [
        { field: "TYPE_OF_LAW_DESC", title: $scope.Labels.lblPractType, editor: FirmPracticeDropDownEditor },
    { field: "FIRM_PCT", title: $scope.Labels.FrmPracPerFirm, hidden: !$scope.IsOpenFromTools, format: "{0:n0}", width: "20%" },
    {
        field: "EMPLOYEE_ID", title: "Employee Id", hidden: true, menu: false
    },
    {
        field: "FULL_NAME", title: $scope.Labels.FrmPracPrimaryCon, hidden: !$scope.IsOpenFromTools, editor: $('#templatePrimaryContact').html()
    }, {
        command: [{
            name: "edit", text: { edit: " ", cancel: " ", update: " " }
        }, {
            imageClass: "k-icon k-delete", click: FirmPracticeGridOptionsremove, text: " "
        }], title: "", width: "100px", hidden: !$scope.IsOpenFromTools
    }
    ]

    $scope.FirmPracticeGridOptions.datasource = $scope.FirmPracticeAreaGridSource;
    function FirmPracticeGridOptionsremove(e) {

        if (e !== undefined)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.PracticeDeleteMsg,
            title: $scope.Labels.LegalSolutionsSuite,
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        $.ajax({
                            url: deleteFirmPracAreaAPI,
                            cache: false,
                            dataType: "json",
                            async: false,
                            data: {
                                iEnvId: localStorageService.get("userProfileData").EnvId,
                                iFirmId: localStorageService.get("FirmId"),
                                itypeofLawId: dataItem.TYPE_OF_LAW_ID,
                                dFirmPct: dataItem.FIRM_PCT
                            },
                            success: function (result) {
                                $scope.FirmPracticeAreaGridSource.read();
                            },
                            error: function (result) {
                                alert(result);
                            }
                        });
                    }
                },
                NO: {
                    label: "No"
                }
            }
        });
    }


    $scope.OpenDirectorySearch = function () {
        searchDirScope.Open(true, $scope.directoryCategoryCode !== '');
    }

    searchDirScope.$on('employee-assigned', function (event, employeeObj) {
        $("#lblContact").val(employeeObj.employeeId);
        if (employeeObj.employeeName.trim() === ',')
            $("#txtcontact").val(employeeObj.companyName);
        else
            $("#txtcontact").val(employeeObj.employeeName);
        $("#txtcontact").focus();
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
        $scope.directoryWindow.close();
        $scope.ClientReferencValidate();
    });

    $scope.UnAssignContact = function () {
        $("#lblContact").val(0);
        $("#txtcontact").val("");
        if ($scope.$root && $scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }
    $scope.FirmPracticeGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };
    $scope.FirmPracticeGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.FirmPracticeGridOptions.dataBound = function (e) {
        if (!$scope.IsOpenFromTools)
            $("#firmPracticeGrid   .k-grid-toolbar").hide();

        $("#firmPracticeGrid tbody tr .k-grid-edit").each(function () {
            var currentDataItem = $("#firmPracticeGrid").data("kendoGrid").dataItem($(this).closest("tr"));
            //Check in the current dataItem if the row is editable
            if (currentDataItem.TYPE_OF_LAW_DESC == 'Other') {
                $(this).remove();
            }
        });
        preventActionFirmPrac = false;
        commonLssService.CheckGrid('LSS Firm Practice Area Grid Export', 'firmPracticeGrid');
    }
    $scope.FirmPracticeGridOptions.edit = function (e) {
        e.model.dirty = true;
        preventActionFirmPrac = true;
        if (e.model.isNew() != true) {
            $("#lblContact").val(e.model.EMPLOYEE_ID);
            $("#txtcontact").val(e.model.FULL_NAME);
        }
    }
    $scope.FirmPracticeGridOptions.saveChanges = function () {
        preventActionFirmPrac = false;
    };
    $scope.FirmPracticeGridOptions.cancel = function () {
        preventActionFirmPrac = false;
    };
    $scope.listViewTemplateOffAddress = $("#templateOffAddress").html();
    $scope.listViewTemplateoffCompRateInfo = $("#templateoffCompRateInfo").html();

    $scope.OfficeGridOptions = function (dataItem) {
        var OfficeGrid = jQuery.extend({}, commonLssService.lssGridConfig('LSS Office Information Grid Export', 'OffInfoGrid' + dataItem.OfficeId));
        OfficeGrid.autoBind = true;

        OfficeGrid.detailCollapse = function (e) {
        }

        OfficeGrid.detailExpand = function (e) {
            if ($scope.expandedAddRow != null && $scope.expandedAddRow[0] != e.masterRow[0]) {
                $scope.theFirmGrid.collapseRow($scope.expandedAddRow);
            }
            $scope.expandedAddRow = e.masterRow;
        }

        OfficeGrid.detailInit = function (e) {
            $scope.tabStripOff = e.detailRow.find(".tab-adddetails").data("kendoTabStrip");
            $scope.tabStripOff.bind("select", $scope.onTabSelectOff);

            var inputData = {
                iEnvId: localStorageService.get("userProfileData").EnvId,
                iFirmId: localStorageService.get("FirmId")
            };

            $scope.OfficeAddDetailsListViewSource = new kendo.data.DataSource({
                type: "json",
                transport: {
                    read: function (options) {
                        options.success(e.data);
                    },
                },
                batch: true,
                schema: {
                    model: {
                        fields: {
                            CompanyName: { type: "string" },
                            CompanyTypeCD: { type: "string" },
                            ServiceArea: { type: "string" },
                            CompanyId: { type: "string" },
                            OfficeId: { type: "string" },
                            OfficeName: { type: "string" },
                            OFFICE_TYPE_CD: { type: "string" },
                            ADDRESS1: { type: "string" },
                            ADDRESS2: { type: "string" },
                            ADDRESS3: { type: "string" },
                            TaxIDField: { type: "string" },
                            City: { type: "string" },
                            StateCd: { type: "string" },
                            PostalCd: { type: "string" },
                            CountryCd: { type: "string" },
                            PhoneNO: { type: "string" },
                            TollFreePhoneNo: { type: "string" },
                            FaxNo: { type: "string" },
                            EmailAddress: { type: "string" },
                            LastName: { type: "string" },
                            FirstName: { type: "string" },
                            MiddleInitial: { type: "string" },
                            EmpEmail: { type: "string" },
                            AddnlLastName: { type: "string" },
                            AddnlFirstName: { type: "string" },
                            AddnlMiddleInitial: { type: "string" },
                            AddnlEmpEmail: { type: "string" },
                            CurrentRate: { type: "string" }
                        }
                    }
                }
            });

            $scope.listViewOffAddInfo = e.detailRow.find(".offAddress-details").data("kendoListView");
            ////Attach the datasource to the detail Firm Info listview
            $scope.listViewOffAddInfo.setDataSource($scope.OfficeAddDetailsListViewSource);

            $scope.CompositeRateSource = new kendo.data.DataSource({
                type: "json",
                transport: {
                    read: function (options) {
                        $.ajax({
                            url: getCompositeRateAPI,
                            data: {
                                iEnvId: localStorageService.get("userProfileData").EnvId,
                                FirmOffId: e.data.OfficeId
                            },
                            dataType: "json",
                            async: false,
                            success: function (result) {
                                options.success(result);
                            },
                            error: function (result) {
                                options.error(result);
                            }
                        });
                    }
                },
                batch: true,
                schema: {
                    model: {
                        fields: {
                            CompositeRate: { type: "string" },
                        }
                    }
                }
            });

            $scope.listViewOffCompRate = e.detailRow.find(".offCompRateInfo").data("kendoListView");
            $scope.listViewOffCompRate.setDataSource($scope.CompositeRateSource);

            $scope.timeKeepersSource = new kendo.data.DataSource({
                type: "json",
                transport: {
                    read: function (options) {
                        $.ajax({
                            url: getLawFrmProfileInfoAPI,
                            data: inputData,
                            dataType: "json",
                            async: false,
                            success: function (result) {
                                var tkcRes = [];
                                for (var i = 0; i < result.LawFirmTimeKeeperVM.length; i++) {
                                    if (result.LawFirmTimeKeeperVM[i].OfficeId == e.data.OfficeId) {
                                        tkcRes.push(result.LawFirmTimeKeeperVM[i]);
                                    }
                                }
                                setTimeout(function () {
                                    options.success(tkcRes);
                                }, 500);
                            },
                            error: function (result) {
                                options.error(result);
                            }
                        });
                    }
                },
                pageSize: 5,
                schema: {
                    model: {
                        fields: {
                            OfficeId: { type: "number" },
                            TimeKeeperCatCD: { type: "string" },
                            AvgHourlyRate: { type: "decimal" },
                            SortSeq: { type: "number" }
                        }
                    }
                }
            });

            $scope.listViewOffAddInfo = e.detailRow.find(".TimeKeepersGrid").data("kendoGrid");
            $scope.listViewOffAddInfo.setDataSource($scope.timeKeepersSource);

            $scope.CaseYearsDataSource = new kendo.data.DataSource({
                type: "json",
                transport: {
                    read: function (options) {
                        $.ajax({
                            url: getLawFrmProfileInfoAPI,
                            data: inputData,
                            dataType: "json",
                            async: false,
                            success: function (result) {
                                var CasesRes = [];
                                for (var i = 0; i < result.LawFirmCasesDataVM.length; i++) {
                                    if (result.LawFirmCasesDataVM[i].OfficeId == e.data.OfficeId) {
                                        CasesRes.push(result.LawFirmCasesDataVM[i]);
                                    }
                                }
                                setTimeout(function () {
                                    options.success(CasesRes);
                                }, 500);
                            },
                            error: function (result) {
                                options.error(result);
                            }
                        });
                    }
                },
                pageSize: 5,
                schema: {
                    model: {
                        fields: {
                            OfficeId: { type: "number" },
                            CurrentCases: { type: "string" },
                            CurrentFeeAmt: { type: "decimal" },
                            PriorCases: { type: "string" },
                            PriorFeeAmt: { type: "decimal" }
                        }
                    }
                }
            });

            $scope.gridCurrentYear = e.detailRow.find(".CurrentYearGrid").data("kendoGrid");
            $scope.gridCurrentYear.setDataSource($scope.CaseYearsDataSource);
            $scope.gridPriorYear = e.detailRow.find(".PriorYearGrid").data("kendoGrid");
            $scope.gridPriorYear.setDataSource($scope.CaseYearsDataSource);


            $scope.DivisionDataSource = new kendo.data.DataSource({
                type: "json",
                transport: {
                    read: function (options) {
                        $.ajax({
                            url: getLawFrmProfileInfoAPI,
                            data: inputData,
                            dataType: "json",
                            async: false,
                            success: function (result) {
                                var DivRes = [];
                                for (var i = 0; i < result.LawFirmTypeDivisionVM.length; i++) {
                                    if (result.LawFirmTypeDivisionVM[i].OfficeId == e.data.OfficeId && result.LawFirmTypeDivisionVM[i].DivisionId > 0) {
                                        DivRes.push(result.LawFirmTypeDivisionVM[i]);
                                    }
                                }
                                setTimeout(function () {
                                    options.success(DivRes);
                                }, 500);
                            },
                            error: function (result) {
                                options.error(result);
                            }
                        });
                    }
                },
                pageSize: 5,
                schema: {
                    model: {
                        fields: {
                            DivLFTypeId: { type: "number" },
                            OfficeId: { type: "number" },
                            DivisionId: { type: "number" },
                            LFTypeId: { type: "number" },
                            DivLFType: { type: "string" },
                            LineOfBusiness: { type: "string" },
                            PracArea: { type: "string" }
                        }
                    }
                }
            });

            $scope.gridDivisionDetails = e.detailRow.find(".DivisionDetailsGrid").data("kendoGrid");
            $scope.gridDivisionDetails.setDataSource($scope.DivisionDataSource);

            if ($scope.ClientReferenc == "1") {
                e.detailRow.find("#DivisionDetailsGrid").show();
                e.detailRow.find("#PriorYearGrid").show();
                e.detailRow.find("#CurrentYearGrid").show();
                e.detailRow.find("#lblCurrentYearGrid").show();
                e.detailRow.find("#lblPriorYearGrid").show();


            }
            else {
                e.detailRow.find("#DivisionDetailsGrid").hide();
                e.detailRow.find("#PriorYearGrid").hide();
                e.detailRow.find("#CurrentYearGrid").hide();
                e.detailRow.find("#lblCurrentYearGrid").hide();
                e.detailRow.find("#lblPriorYearGrid").hide();
            }


        }
        OfficeGrid.columns = [
            { field: "OfficeName", title: $scope.Labels.OfficeName },
        ];

        OfficeGrid.dataSource = $scope.lawfirmOfficeInfoSource;
        return OfficeGrid;
    };

    $scope.PerRatingGridDetailsOptions = {
        scrollable: false,
        sortable: true,
        pageable: false,
        autoBind: true,
        selectable: true,
        dataBinding: function () {
            record = (this.dataSource.page() - 1) * this.dataSource.pageSize();
        },
        columns: [{ title: "S.No", template: "#= ++record #", width: 29 },
        { field: "CaseTypeDesc", title: $scope.Labels.CaseType01, width: 299 },
        { field: "AverageRatingCaseType", template: '<a href="##" ng-click="ViewAttRatingReport(\'#=CaseTypeDesc#\')">#=AverageRatingCaseType#</a>', title: $scope.Labels.Rating02, width: 100 },
        { field: "MatterCount", title: $scope.Labels.Cases, width: 99 },
        /*{ field: "LeadAttorney", title: $scope.Labels.LeadAttorney, width: 200 },*/
        { field: "ClaimRepName", template: '<a href="##" ng-click="SendEmail($event)">#=ClaimRepName#</a>', title: $scope.Labels.ClaimRepName, width: 200 }
        ]
    };



    $scope.PerRatingGridOptions = function (dataitem) {

        var PerRatingGrid = jQuery.extend({}, commonLssService.lssGridConfig('LSS Per Rating Grid Export', 'PerRatingGrid' + dataitem.OfficeId));

        PerRatingGrid.detailCollapse = function (e) {
        }

        PerRatingGrid.detailExpand = function (e) {
            if ($scope.expandedPerRow != null && $scope.expandedPerRow[0] != e.masterRow[0]) {
                $scope.theFirmGrid.collapseRow($scope.expandedPerRow);
            }
            $scope.expandedPerRow = e.masterRow;
        }

        PerRatingGrid.detailInit = function (e) {
            var inputData = {
                iEnvId: localStorageService.get("userProfileData").EnvId,
                iFirmId: e.data.FirmId
            };

            $scope.PerRatingDetailsSource = new kendo.data.DataSource({
                type: "json",
                transport: {
                    read: function (options) {
                        //options.success(e.data);
                        $.ajax({
                            url: getLawFrmProfileInfoAPI,
                            data: inputData,
                            dataType: "json",
                            async: false,
                            success: function (result) {
                                setTimeout(function () {
                                    var PerRatingRes = [];
                                    for (var i = 0; i < result.LawFirmPerRatingVM.length; i++) {
                                        if (result.LawFirmPerRatingVM[i].TempId == 0 && result.LawFirmPerRatingVM[i].CaseTypeId == e.data.CaseTypeId) {
                                            PerRatingRes.push(result.LawFirmPerRatingVM[i]);
                                        }
                                    }
                                    options.success(PerRatingRes);
                                    options.success(PerRatingRes);
                                }, 500);
                            },
                            error: function (result) {
                                options.error(result);
                            }
                        });
                    }
                },
                pageSize: PerRatingGrid.pageable.pageSize,
                schema: {
                    model: {
                        fields: {
                            FirmId: { type: "number" },
                            CaseTypeId: { type: "number" },
                            CaseTypeCode: { type: "string" },
                            CaseTypeDesc: { type: "string" },
                            MatterCount: { type: "string" },
                            AverageRatingCaseType: { type: "string" },
                            LeadAttorney: { type: "string" },
                            ClaimRepName: { type: "string" }
                        }
                    }
                }
            });
            $scope.listViewPerRating = e.detailRow.find(".PerRatingGridDetails").data("kendoGrid");
            $scope.listViewPerRating.setDataSource($scope.PerRatingDetailsSource);
            $('#PerRatingGridDetails .k-grid-header').hide();

        }

        PerRatingGrid.dataBinding = function () {

            record1 = (this.dataSource.page() - 1) * this.dataSource.pageSize();
        }

        PerRatingGrid.columns = [{ title: "#", template: "#= ++record1 #", width: 30 },
            { field: "CaseTypeDesc", title: $scope.Labels.CaseType01, width: 300 },
            { field: "AverageRatingCaseType", title: $scope.Labels.Rating02, width: 100 },
            { field: "MatterCount", title: $scope.Labels.Cases, width: 100 },
            /*{ field: "LeadAttorney", title: $scope.Labels.LeadAttorney, width: 200 },*/
            { field: "ClaimRepName", title: $scope.Labels.ClaimRepName, width: 200 }
        ];

        PerRatingGrid.dataSource = $scope.lawfirmPerRatingSource;
        return PerRatingGrid;
    }

    var ofcGridOptions = function (gridName) {
        var grdOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + gridName + ' Export', gridName));
        grdOptions.autoBind = true; grdOptions.groupable = false;
        grdOptions.pageable = { pageSize: 10, buttonCount: 3, input: false, refresh: true };
        grdOptions.height = 230;
        grdOptions.selectable = true;
        return grdOptions;
    };

    $scope.CurrentYearGridOptions = ofcGridOptions('OfficeGrid');
    $scope.CurrentYearGridOptions.columns = [
         //{ title: "#", template: "#= ++record #", width: 30 },
        { field: "CurrentCases", title: $scope.Labels.Cases01 },
        { field: "CurrentFeeAmt", title: $scope.Labels.PaidLegal, template: "#= kendo.toString(CurrentFeeAmt, 'n2') #" }
    ];

    $scope.PriorYearGridOptions = ofcGridOptions('PriorYearGrid');
    $scope.PriorYearGridOptions.columns = [
         //{ title: "#", template: "#= ++record #", width: 30 },
        { field: "PriorCases", title: $scope.Labels.Cases01 },
        { field: "PriorFeeAmt", title: $scope.Labels.PaidLegal, template: "#= kendo.toString(PriorFeeAmt, 'n2') #" }
    ];

    $scope.TimeKeepersGridOptions = ofcGridOptions('TimeKeepersGrid');
    $scope.TimeKeepersGridOptions.dataBinding = function () { record = 0; }
    $scope.TimeKeepersGridOptions.columns = [
               //{ title: "#", template: "#= ++record #", width: 30 },
                { field: "TimeKeeperCatCD", title: $scope.Labels.Categories, template: '<a href="\\#" onclick="OnClickTKDetails(event);">#:TimeKeeperCatCD#</a>' },
                { field: "AvgHourlyRate", title: $scope.Labels.AvgHourlyRate, template: "#= kendo.toString(AvgHourlyRate, 'n2') #" }];


    $scope.CaseRatingGridOptions = function (dataItem) {
        var CaseRatingGrid = jQuery.extend({}, commonLssService.lssGridConfig('LSS Case Rating Grid Export', 'CaseRatingGrid' + dataItem.OfficeId));
        CaseRatingGrid.columns = [
            { field: "CaseDate", title: $scope.Labels.Date, template: "#= kendo.toString(kendo.parseDate(CaseDate, 'yyyy-MM-dd'), 'MM/dd/yyyy') #" },
            { field: "Author", title: $scope.Labels.Author },
            { field: "ExpText", title: $scope.Labels.ExpText }];

        return CaseRatingGrid;
    };
    $scope.addLawFirmListViewDataBound = function (e) {
        if (e.sender.dataSource.total() > 0) {
            $scope.showFirmGrid = false;
            $scope.showLawGrid = false;
        }
    }

    $scope.ExpandSearchPanel = function () {
        panelBar.select(panelBar.element.children("li")[0]);
        var item = panelBar.select();

        panelBar.expand(item);
    }

    $scope.DivisionDetailsGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Division Grid Export', 'DivisionDetailsGrid'));

    $scope.DivisionDetailsGridOptions.columns = [
        { field: "DivLFType", title: $scope.Labels.DivisionLawFirmType },
        { field: "LineOfBusiness", title: $scope.Labels.LineOfBuisness },
        { field: "PracArea", title: $scope.Labels.PracticeArea }
    ];
    $scope.DivisionDetailsGridOptions.autoBind = true;
    $scope.DivisionDetailsGridOptions.groupable = false;
    $scope.loadGrid = function () {
        var searchType = $("input[name=SearchType]:checked").val();
        if (searchType == "F") {
            $scope.isNewSearch = true;
            $scope.showFirmGrid = true;
            $scope.showLawGrid = false;
            $scope.showMessage = false;
            $('#EmpPracticeArea').prop("disabled", true);
            $scope.theFirmGrid.dataSource.read();
            if ($scope.FirmApprovalAssignment == 'Y')
                $scope.showDndLabel = true;
        }
        else {
            $('#EmpPracticeArea').prop("disabled", false);
            $scope.isNewSearch = true;
            $scope.showLawGrid = true;
            $scope.showFirmGrid = false;
            $scope.showMessage = false;
            $scope.theLawGrid.dataSource.read();
        }
        var panelbar = $("#panelbarLF").data("kendoPanelBar");
        panelbar.collapse($("li", panelbar.element));
    };

    $scope.clearFilter = function () {
        if ($scope.currentCompanyTypeCode === 'L') {
            $('input:radio[name="SearchType"]').filter('[value="L"]').attr('checked', true);
            $('input:radio[name="DisplayType"]').filter('[value="E"]').attr('checked', true);
        }
        else {
            $('input:radio[name="SearchType"]').filter('[value="F"]').attr('checked', true);
            $('input:radio[name="DisplayType"]').filter('[value="B"]').attr('checked', true);
        }
        $('#LawFirmTypeComboBox').data("kendoComboBox").select(-1);
        $('#divisionComboBox').data("kendoComboBox").select(-1);

        $('#CaseTypeComboBox').data("kendoComboBox").select(-1);
        $('#ReginalCounselComboBox').data("kendoComboBox").select(-1);
        $('#NationalCounselComboBox').data("kendoComboBox").select(-1);
        $('#LawPracticeTypeComboBox').data("kendoComboBox").select(-1);
        $('#LineofBusiness').data("kendoComboBox").select(-1);
        $('#FedDistrictComboBox').data("kendoComboBox").select(-2);
        $('#CourtComboBox').data("kendoComboBox").select(-1);
        $('#CountryComboBox').data("kendoComboBox").refresh();
        $('#stateComboBox').data("kendoComboBox").select(-2);
        $('#cityComboBox').data("kendoComboBox").select(-1);
        $("#FirmNameCombobox").val("");
        $("#LawyerLastName").val("");
        $("#MinCaseTypeRating").val("");

    }
    $scope.takeGridData = function () {
        var searchType = $("input[name=SearchType]:checked").val();
        var displayType = $("input[name=DisplayType]:checked").val();
        var caseType = $('#CaseTypeComboBox').data("kendoComboBox").value();
        var stateId = $('#stateComboBox').data("kendoComboBox").value();
        var lawFirmType = $('#LawFirmTypeComboBox').data("kendoComboBox").value();
        var lawPracticeType = $('#LawPracticeTypeComboBox').data("kendoComboBox").value();
        var division = $('#divisionComboBox').data("kendoComboBox").value();
        var lineofBusiness = $('#LineofBusiness').data("kendoComboBox").value();
        var country = $('#CountryComboBox').data("kendoComboBox").value();
        var court = $('#CourtComboBox').data("kendoComboBox").value();
        var city = $('#cityComboBox').data("kendoComboBox").text();
        var fedDistrict = $('#FedDistrictComboBox').data("kendoComboBox").value();
        var nationalCounsel = $('#NationalCounselComboBox').data("kendoComboBox").value();
        var reginalCounsel = $('#ReginalCounselComboBox').data("kendoComboBox").value();
        var EmployeePracticeArea = parseInt($('#EmpPracticeArea').val());
        if (isNaN(EmployeePracticeArea))
            EmployeePracticeArea = -1;
        var intCompanyId = -1;
        // check if currentCompanyTypeCode is L then current firm and laywe will show other wise all firm will show
        if ($scope.currentCompanyTypeCode === 'L')
            intCompanyId = localStorageService.get("userProfileData").CompanyId;
        var firmName = $("#FirmNameCombobox").val();
        if (firmName === null) { firmName = "null"; }
        if (firmName.indexOf('\'') >= 0) {
            //do something        
            firmName = firmName.replace(/'/g, "%");
        }
        var lawyerLastName = EscapeSpecialChars($("#LawyerLastName").val());
        var minCaseTypeRating = EscapeSpecialChars($("#MinCaseTypeRating").val());
        if (typeof displayType === 'undefined' || displayType === 'null')
            displayType = "B";

        if (displayType == 'C') {
            if (typeof firmName === '' || firmName === 'All' || firmName === 'null' || firmName === 'undefined')
                firmName = "";
            if (typeof lawyerLastName === '' || lawyerLastName === 'undefined')
                lawyerLastName = "";
        }
        else if (displayType == 'B') {
            if (typeof firmName === '' || firmName === 'All' || firmName === 'null' || firmName === 'undefined')
                firmName = "";
            if (typeof lawyerLastName === '' || lawyerLastName === 'undefined')
                lawyerLastName = "";
        }
        localStorageService.add("FirmName", firmName);
        if (typeof minCaseTypeRating === '' || minCaseTypeRating === "") minCaseTypeRating = -1;

        if (typeof lawFirmType === 'undefined' || lawFirmType === '' || lawFirmType === '0')
            lawFirmType = -1;
        if (typeof caseType === 'undefined' || caseType === '' || caseType === '0')
            caseType = -1;
        if (typeof stateId === 'undefined' || stateId === '' || stateId === '0' || stateId === "Must Select Country First")
            stateId = -1;
        if (typeof lawPracticeType === 'undefined' || lawPracticeType === '' || lawPracticeType === '0')
            lawPracticeType = -1;
        if (typeof division === 'undefined' || division === '' || division === '0')
            division = -1;
        if (typeof lineofBusiness === 'undefined' || lineofBusiness === '' || lineofBusiness === '0')
            lineofBusiness = "";
        if (typeof country === 'undefined' || country === '' || country === '0')
            country = "";
        if (typeof court === 'undefined' || court === '' || court === '0')
            court = "";
        if (typeof city === 'undefined' || city === '' || city === '0' || city === "Must Select State First")
            city = "";
        if (typeof fedDistrict === 'undefined' || fedDistrict === '' || fedDistrict === '0')
            fedDistrict = -1;
        if (typeof nationalCounsel === 'undefined' || nationalCounsel === '' || nationalCounsel === '0')
            nationalCounsel = "";
        if (typeof reginalCounsel === 'undefined' || reginalCounsel === '' || reginalCounsel === '0')
            reginalCounsel = "";

        if (!$scope.DivisionId)
            $scope.DivisionId = 0;

        return {
            iEnvId: localStorageService.get("userProfileData").EnvId,
            intCompanyId: intCompanyId,
            strFirmName: firmName,
            strLawyerName: lawyerLastName,
            intCaseTypeId: caseType,
            intCaseRat: minCaseTypeRating,
            intPractAreaId: lawPracticeType,
            strCountryCd: country,
            strJurisCd: court,
            intFedDistId: fedDistrict,
            intStateId: stateId,
            strCityName: city,
            intTypeOfLaw: lawFirmType,
            intDivId: division,
            strLOBCd: lineofBusiness,
            strNationalCounselInd: nationalCounsel,
            strRegionalCounselInd: reginalCounsel,
            numOfParams: 18,
            empPractAreaId: EmployeePracticeArea,
            matterDivID: $scope.DivisionId,
            displayType: displayType
        };
    }


    //Division Datasources used for comboBoxes in the Filter div
    $scope.SearchDivisionDataSource = {
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getDivisionsAllAPI,
                    data: {
                        iEnvId: localStorageService.get("userProfileData").EnvId,
                        iEmpId: localStorageService.get("userProfileData").EmployeeId
                    },
                    dataType: "json",
                    success: function (result) {
                        options.success(result);
                        $('#divisionComboBox').data("kendoComboBox").list.width("auto");
                    }
                });
            }
        },
        schema: {
            model: {
                id: "DivisionID",
                fields: {
                    DivisionID: { type: "number" },
                    DivisionName: { type: "string" }
                }
            }
        }
    };

    //LawFirmType Datasources used for comboBoxes in the Filter div
    $scope.SearchLawFirmTypeDataSource = {
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getlawfirmTypeCodesAPI,
                    data: {
                        iEnvId: localStorageService.get("userProfileData").EnvId
                    },
                    dataType: "json",
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    //LawFirmType Datasources used for comboBoxes in the Filter div
    $scope.SearchLawPracticeTypeDataSource = {
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getLkUpPracticeAreasAPI,
                    data: {
                        iEnvId: localStorageService.get("userProfileData").EnvId
                    },
                    dataType: "json",
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    //LawFirmType Datasources used for comboBoxes in the Filter div
    $scope.SearchLineofBusinessDataSource = {
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getLineOfBusinessAllAPI,
                    data: {
                        iEnvId: localStorageService.get("userProfileData").EnvId
                    },
                    dataType: "json",
                    success: function (result) {
                        options.success(result);
                        $('#LineofBusiness').data("kendoComboBox").list.width("auto");
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    //CaseType Datasources used for comboBoxes in the Filter div
    $scope.SearchCaseTypeDataSource = {
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getCaseTypesAPI,
                    data: {
                        iEnvId: localStorageService.get("userProfileData").EnvId,
                    },
                    dataType: "json",
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    //Court Datasources used for comboBoxes in the Filter div
    $scope.SearchCourtDataSource = {
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getLkUpJurisdictionAPI,
                    data: {
                        iEnvId: localStorageService.get("userProfileData").EnvId
                    },
                    dataType: "json",
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    //Country Datasources used for comboBoxes in the Filter div
    $scope.SearchCountryDataSource = {
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getLkUpCountriesAPI,
                    data: {
                        iEnvId: localStorageService.get("userProfileData").EnvId
                    },
                    dataType: "json",
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    //Division Databound for comboBoxes in the Filter div
    $scope.SearchDivisionDataBound = function (e) {
        var searchDivisionCtrl = $("#divisionComboBox").data("kendoComboBox");
        searchDivisionCtrl.select(-1);
    }

    //LawFirmType Databound for comboBoxes in the Filter div
    $scope.SearchLawFirmTypeDataBound = function (e) {
        var searchLawFirmTypeCtrl = $("#LawFirmTypeComboBox").data("kendoComboBox");
        searchLawFirmTypeCtrl.select(-1);
    }

    //LawPracticeType Databound for comboBoxes in the Filter div
    $scope.SearchLawPracticeTypeDataBound = function (e) {
        var searchLawPracticeTypeCtrl = $("#LawPracticeTypeComboBox").data("kendoComboBox");
        searchLawPracticeTypeCtrl.select(-1);
    }

    //LawPracticeType Databound for comboBoxes in the Filter div
    $scope.SearchLineofBusinessDataBound = function (e) {
        var searchLineofBusinessCtrl = $("#LineofBusiness").data("kendoComboBox");
        searchLineofBusinessCtrl.select(-1);
    }

    //CaseType Databound for comboBoxes in the Filter div
    $scope.SearchCaseTypeDataBound = function (e) {
        var searchCaseTypeCtrl = $("#CaseTypeComboBox").data("kendoComboBox");
        searchCaseTypeCtrl.select(-1);
    }

    //Court Databound for comboBoxes in the Filter div
    $scope.searchCourtDataBound = function (e) {
        var searchCourtCtrl = $("#CourtComboBox").data("kendoComboBox");
        searchCourtCtrl.select(-1);
        $('#CourtComboBox').bind('change', $scope.CourtComboBoxOnChange);
        $scope.CourtComboBoxOnChange();
    }


    $scope.CourtComboBoxOnChange = function (e) {
        $scope.FedDistrict();
        $('#FedDistrictComboBox').data("kendoComboBox").refresh();
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
    }
    //Country Databound for comboBoxes in the Filter div
    $scope.searchCountryDataBound = function (e) {
        $scope.countryCtrl = $("#CountryComboBox").data("kendoComboBox");
        //$scope.countryCtrl.select(-1);
        $scope.countryCtrl.text("United States");
        $scope.stateCtrl = $("#stateComboBox").data("kendoComboBox");
        $('#CountryComboBox').bind('change', $scope.CountryComboBoxOnChange);
        $scope.CountryComboBoxOnChange();
    }


    $scope.CountryComboBoxOnChange = function (e) {
        if (typeof $scope.countryCtrl.selectedIndex === 'undefined' || $scope.countryCtrl.selectedIndex === -1) {
            $('#stateComboBox').data("kendoComboBox").setDataSource();
            $('#stateComboBox').data("kendoComboBox").dataSource.add({
                State: "Must Select Country First", StateId: "0"
            });
            $('#stateComboBox').data("kendoComboBox").select(0);
        }
        else {
            var dataSource = new kendo.data.DataSource({
                type: "json",
                transport: {
                    read: {
                        url: getStateDataAPI,
                        data: {
                            iEnvID: localStorageService.get("userProfileData").EnvId,
                            sCountryCode: $scope.countryCtrl.value()
                        },
                        dataType: "json",
                        success: function (result) {
                            result.unshift({ "StateId": "0", "State": "All" });
                            options.success(result);
                        }
                    }
                }
            });
            $('#stateComboBox').data("kendoComboBox").setDataSource(dataSource);
            $('#stateComboBox').data("kendoComboBox").select(0);
            $('#stateComboBox').data("kendoComboBox").text(null);
            $('#stateComboBox').data("kendoComboBox").refresh();
            $('#stateComboBox').bind('change', $scope.StateComboBoxOnChange);
            $scope.StateComboBoxOnChange();
        }
    }
    $scope.PracticeAreaDataSource = {
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getPracticeAreaAPI,
                    data: {
                        iEnvID: localStorageService.get("userProfileData").EnvId
                    },
                    dataType: "json",
                    success: function (result) {
                        result.unshift({ "Description": "All" });
                        options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };

    $scope.EmpPracticeAreaDataSource = {
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getEmpPracticeAreaAPI,
                    data: {
                        iEnvID: localStorageService.get("userProfileData").EnvId
                    },
                    dataType: "json",
                    success: function (result) {
                        result.unshift({ "Description": "All" });
                        options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };
    //var dataSource = new kendo.data.DataSource({
    //            type: "json",
    //            transport: {
    //                read: {
    //                    url: getEmpPracticeAreaAPI,
    //                    data: {
    //                        iEnvID: localStorageService.get("userProfileData").EnvId,
    //                        iStateId: $scope.stateCtrl.value()
    //                    },
    //                    dataType: "json",
    //                    success: function (result) {
    //                        result.unshift({ "City": "All" });
    //                        options.success(result);
    //                    }

    //                }
    //            }
    //        });
    //$('#EmpPracticeArea').data("kendoComboBox").setDataSource(dataSource);

    $scope.StateComboBoxOnChange = function (e) {
        //if (typeof $scope.stateCtrl.selectedIndex === 'undefined' || $scope.stateCtrl.selectedIndex === -1) {
        //    $('#cityComboBox').data("kendoComboBox").setDataSource();
        //    $('#cityComboBox').data("kendoComboBox").dataSource.add({
        //        City: "Must Select State First", StateId: "0"
        //    });
        //    $('#cityComboBox').data("kendoComboBox").select(0);
        //}
        //else {
        var dataSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: {
                    url: getLkUpCitiesByStateAPI,
                    data: {
                        iEnvID: localStorageService.get("userProfileData").EnvId,
                        iStateId: $scope.stateCtrl.value() == 0 || $scope.stateCtrl.value() == "" ? 0 : $scope.stateCtrl.value()
                    },
                    dataType: "json",
                    success: function (result) {
                        result.unshift({ "City": "All" });
                        options.success(result);
                    }

                }
            }
        });
        $('#cityComboBox').data("kendoComboBox").setDataSource(dataSource);
        $('#cityComboBox').data("kendoComboBox").refresh();
        $('#cityComboBox').data("kendoComboBox").select(-1);
        $('#cityComboBox').data("kendoComboBox").text(null);
        var dataSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: {
                    url: getLkUpFedDistrictAPI,
                    data: {
                        iEnvID: localStorageService.get("userProfileData").EnvId,
                        iStateId: $scope.stateCtrl.value() == 0 || $scope.stateCtrl.value() == "" ? 0 : $scope.stateCtrl.value()
                    },
                    dataType: "json",
                    success: function (result) {
                        result.unshift({ "DISTRICT_ID": "0", "DISTRICT_NAME": "All" });
                        options.success(result);
                    }

                }
            }
        });
        $('#FedDistrictComboBox').data("kendoComboBox").setDataSource(dataSource);
        $('#FedDistrictComboBox').data("kendoComboBox").refresh();
        $('#FedDistrictComboBox').data("kendoComboBox").select(0);
    }
    //}


    $scope.NewWindow = function () {
        var webSitePath = hrefLink.text;
        //hrefLink.href = hrefLink.text;
        window.open(webSitePath, '_blank');
    }

    $scope.CityEnabled = function () {
        var stateId;
        if (typeof $('#stateComboBox').data("kendoComboBox") !== 'undefined') {
            stateId = $('#stateComboBox').data("kendoComboBox").value();
        }
        if (stateId != "" && stateId >= 0) {
            return false;
        }
        else { return true; }
    }

    $scope.FedDistrict = function () {
        var stateId;
        var court;
        if (typeof $('#stateComboBox').data("kendoComboBox") !== 'undefined') {
            stateId = $('#stateComboBox').data("kendoComboBox").value();
        }
        if (typeof $('#CourtComboBox').data("kendoComboBox") !== 'undefined') {
            court = $('#CourtComboBox').data("kendoComboBox").text();
        }
        if (stateId != "" && stateId >= 0 && court == 'Federal') {
            return false;
        }
        else { return true; }
    }

    $scope.ViewAttRatingReport = function (strMatterId) {
        var iMatterId = strMatterId.split(" - ")[0];
        localStorageService.add("MatterId", iMatterId);
        sessionStorage.setItem("MatterId", iMatterId);
        var _url = returnAppUrl(true) + "/Views/Matter/MatterInformation/ViewAttorneyRate.htm?POPUP=true";
        var params = { "popupIndicator": "POPUP" };
        commonLssService.setPopupParameters(params);
        commonLssService.showInModalWindow($("#viewReportlog"), $scope.viewReportlog, $scope.Labels.ViewAttorneyRateTitle, _url, $(window).width() - 400 + "px", $(window).height() - 200 + "px", null, null);
    }
    $scope.SendEmail = function ($event) {
        var _url = returnAppUrl(true) + "/Views/Common/LssEmail/LssEmail.html?POPUP=true";
        var params = { "popupIndicator": "POPUP" };
        commonLssService.setPopupParameters(params);
        commonLssService.showInModalWindow($("#dialog"), $scope.dialog, "Email", _url, $(window).width() - 500 + "px", $(window).height() - 300 + "px", null, null);
    }

    $scope.SearchCollege = function ($event, Type, Role) {
        $event.preventDefault();
        $scope.CollegeType = Type;
        $scope.CollegeRole = Role;
        var _url = returnAppUrl(true) + "/Views/Tools/LawFirmLookup/CollegeLookup.html?POPUP=true";
        var params = { "popupIndicator": "POPUP", "Type": Type, "Role": Role };
        commonLssService.setPopupParameters(params);
        commonLssService.showInModalWindow($("#dlgCollege"), $scope.dlgCollege, "School Details", _url, $(window).width() - 800 + "px", $(window).height() - 120 + "px", null, OnCollegeClose);
    }

    function OnCollegeClose() {
        var CollegeData = localStorageService.get("AssignedCollege");
        if (CollegeData != null) {
            if ($scope.CollegeType == "LAW") {
                $("#txtLawSchool").val(CollegeData.CollegeName);
                $scope.LawyerEduInfo.LAW_SCHOOL_ID = CollegeData.CollegeID;
            }
            else if ($scope.CollegeRole == "UG") {
                $("#txtUGSchool").val(CollegeData.CollegeName);
                $scope.LawyerEduInfo.UNDERGRADUATE_SCHOOL_ID = CollegeData.CollegeID;
            }
            else if ($scope.CollegeRole == "GRAD1") {
                $("#txtGrad1School").val(CollegeData.CollegeName);
                $scope.LawyerEduInfo.GRADUATE1_SCHOOL_ID = CollegeData.CollegeID;
            }
            else if ($scope.CollegeRole == "GRAD2") {
                $("#txtGrad2School").val(CollegeData.CollegeName);
                $scope.LawyerEduInfo.GRADUATE2_SCHOOL_ID = CollegeData.CollegeID;
            }
        }
        //if ($("#dlgCollege") !== undefined && $("#dlgCollege").data("kendoWindow")) {
        //    var dialog = $("#dlgCollege").data("kendoWindow");
        //    dialog.destroy();
        //    $("<div id='dlgCollege'></div>").insertAfter("#dialogTemp");
        //}
    }

    $scope.btnEduSave = function ($event) {
        if ($event !== undefined)
            $event.preventDefault();

        $scope.FillLawyerEduInfo();

        lssAPIFactory.lssAPIConnect('POST', UpdateLawyerEducationInfoAPI,
            {
                iEnvId: profileData.EnvId,
                EmpId: profileData.EmployeeId,
                LawyerId: glblEmpId,
                LawyerEducationInfo: JSON.stringify($scope.LawyerEduInfo)
            })
            .success(function (result) {
                localStorageService.add("cDirty", 'false');
                bootbox.alert({ message: $scope.Labels.EducationSaveMsg, title: $scope.Labels.LegalSolutionsSuite });
            })
            .error(function (result) {
                alert(result);
            });
    }

    $scope.FillLawyerEduInfo = function () {
        $scope.LawyerEduInfo.GRADUATE1_SCHOOL_ID = $scope.LawyerEduInfo.GRADUATE1_SCHOOL_ID === "" ? 0 : $scope.LawyerEduInfo.GRADUATE1_SCHOOL_ID;
        $scope.LawyerEduInfo.GRADUATE2_SCHOOL_ID = $scope.LawyerEduInfo.GRADUATE2_SCHOOL_ID === "" ? 0 : $scope.LawyerEduInfo.GRADUATE2_SCHOOL_ID;
        $scope.LawyerEduInfo.UNDERGRADUATE_SCHOOL_ID = $scope.LawyerEduInfo.UNDERGRADUATE_SCHOOL_ID === "" ? 0 : $scope.LawyerEduInfo.UNDERGRADUATE_SCHOOL_ID;
        $scope.LawyerEduInfo.LAW_SCHOOL_ID = $scope.LawyerEduInfo.LAW_SCHOOL_ID === "" ? 0 : $scope.LawyerEduInfo.LAW_SCHOOL_ID;
        $scope.LawyerEduInfo.UNDERGRADUATE_SCHOOL = $("#txtUGSchool").val();
        $scope.LawyerEduInfo.UNDERGRADUATE_DEGREE = $("#txtUGDegree").val();
        $scope.LawyerEduInfo.UNDERGRADUATE_YEAR = $("#txtUGYear").val() === "" ? 0 : $("#txtUGYear").val();
        $scope.LawyerEduInfo.UNDERGRADUATE_ADDITIONAL_DESC = $("#txtUGDesc").val();
        $scope.LawyerEduInfo.GRADUATE1_SCHOOL = $("#txtGrad1School").val();
        $scope.LawyerEduInfo.GRADUATE1_DEGREE = $("#txtGrad1Degree").val();
        $scope.LawyerEduInfo.GRADUATE1_YEAR = $("#txtGrad1Year").val() === "" ? 0 : $("#txtGrad1Year").val();
        $scope.LawyerEduInfo.GRADUATE1_ADDITIONAL_DESC = $("#txtGrad1Desc").val();
        $scope.LawyerEduInfo.GRADUATE2_SCHOOL = $("#txtGrad2School").val();
        $scope.LawyerEduInfo.GRADUATE2_DEGREE = $("#txtGrad2Degree").val();
        $scope.LawyerEduInfo.GRADUATE2_YEAR = $("#txtGrad2Year").val() === "" ? 0 : $("#txtGrad2Year").val();
        $scope.LawyerEduInfo.GRADUATE2_ADDITIONAL_DESC = $("#txtGrad2Desc").val();
        $scope.LawyerEduInfo.LAW_SCHOOL = $("#txtLawSchool").val();
        $scope.LawyerEduInfo.LAW_DEGREE = $("#txtLawDegree").val();
        $scope.LawyerEduInfo.LAW_YEAR = $("#txtLawYear").val() === "" ? 0 : $("#txtLawYear").val();
        $scope.LawyerEduInfo.LAW_ADDITIONAL_DESC = $("#txtLawDesc").val();
    }

    $scope.btnOthersSave = function ($event) {
        if ($event !== undefined)
            $event.preventDefault();
        $.ajax({
            url: UpdateLawyersOthersInfoAPI,
            data: {
                iEnvId: profileData.EnvId,
                LawyerId: glblEmpId,
                Honors: $("#txtHonors").val(),
                Comments: $("#txtAttComments").val(),
                EmpId: profileData.EmployeeId
            },
            dataType: "json",
            success: function (result) {
                localStorageService.add("cDirty", 'false');
                bootbox.alert({ message: $scope.Labels.OtherSaveMsg, title: $scope.Labels.LegalSolutionsSuite });
            },
            error: function (result) {
            }
        });
    }

    OnClickTKDetails = function (event) {
        event.preventDefault();
        var dataItem = $scope.listViewOffAddInfo.dataItem($(event.currentTarget).closest("tr"));
        $scope.TkDetailDataItem = { officeId: dataItem.OfficeId, tkCatCd: dataItem.TimeKeeperCatCD };

        $("#timekeeperDetailWindow").html("");
        $scope.timekeeperDetailWindow.unbind("activate");
        $scope.timekeeperDetailWindow.refresh({
            url: "Views/Tools/LawFirmLookup/TimekeeperDetail.htm"
        });

        $scope.timekeeperDetailWindow.title($scope.Labels.TimekeeperDetailScreenTitle);
        $scope.timekeeperDetailWindow.bind("activate", $scope.OpenTimeKeeperScreen);
        $scope.timekeeperDetailWindow.open().center();
    }

    $scope.OpenTimeKeeperScreen = function () {
        timekeeperDetailScope.Open(true, $scope.TkDetailDataItem);
    }

    $scope.DeleteContact = function (e) {
        var Companyname = e.dataItem.Company;
        var iEnvId = localStorageService.get("userProfileData").EnvId;

        var iFirmId = e.dataItem.FormId;

        bootbox.dialog({
            message: "Are you sure you want to delete?",
            title: "Legal Solutions Suite",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        $.ajax({
                            url: DeleteClientRefrenceContactAPI,
                            data: {
                                iEnvId: iEnvId,
                                iFirmId: iFirmId,
                                Companyname: Companyname
                            },
                            dataType: "json",
                            async: false,
                            success: function (result) {
                                bootbox.dialog({
                                    closeButton: false,
                                    message: "Client reference data deleted successfully",
                                    title: "Legal Solutions Suite",
                                    buttons: {
                                        Yes: {
                                            label: "OK",
                                            callback: function () {
                                                $(".ClientReferenceGrid").data("kendoGrid").dataSource.read();
                                            }
                                        }
                                    }

                                })
                            },
                        });
                    }
                },
                No: {
                    label: "No"
                }
            }
        })
    }
    $scope.workdataSource = {
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: GetClientRefrencetypesOfWorksAPI,
                    data: {
                        iEnvId: localStorageService.get("userProfileData").EnvId,
                        iFirmId: localStorageService.get("FirmId"),
                        firmInd: "N"
                    },
                    dataType: "json",
                    success: function (result) {
                        result.unshift({ "Id": "0", "DisplayName": "All" });
                        options.success(result);
                    },
                    error: function (result) {
                        options.error(result);
                    }
                });
            }
        }
    };
    $scope.AddContact = function () {

        $("#divaddclientRefrences").show();
        $scope.workdataSource = "";
        var iEnvId = localStorageService.get("userProfileData").EnvId;
        var iFirmId = localStorageService.get("FirmId");
        var firmInd = "N";

        $.ajax({
            url: GetClientRefrencetypesOfWorksAPI,
            data: {
                iEnvId: localStorageService.get("userProfileData").EnvId,
                iFirmId: localStorageService.get("FirmId"),
                firmInd: "N"
            },
            dataType: "json",
            success: function (result) {
                $scope.workdataSource = result;
                $('#WorksComboBox').data("kendoComboBox").setDataSource(result);

            },
            error: function (result) {

            }
        });


    }
    $scope.CancelContact = function () {
        $('#txtCompanyName').val('');
        $('#txtcontact').val('');
        $('#WorksComboBox').val('');
        $('#WorksComboBox:selected').removeAttr('selected');
        $("#divaddclientRefrences").hide();

    }
    $scope.ClientReferencValidate = function () {
        $('#WorksComboBox option:selected').text();
        if ($('#txtCompanyName').val() == '')
            $('#spanCompanyName').show();
        else
            $('#spanCompanyName').hide();
        if (($('#WorksComboBox').val() == '' && $('#WorksComboBox option:selected').text() == '') || ($('#WorksComboBox').val() == null))
            $('#spanWorks').show();
        else
            $('#spanWorks').hide();
        if ($('#txtcontact').val() == '')
            $('#spancontact').show();
        else
            $('#spancontact').hide();

    }
    $scope.SubmitContact = function () {
        var iEnvId = localStorageService.get("userProfileData").EnvId;
        var iFirmId = localStorageService.get("FirmId");
        var Companyname = $("#txtCompanyName").val();
        var strTypeOfWork = $("#WorksComboBox").find('option:selected').text();
        var ipContactId = $("#lblContact").val();
        var iLastUpdateBy = 1;
        if ($('#txtCompanyName').val() == '')
            $('#spanCompanyName').show();
        else
            $('#spanCompanyName').hide();

        var t = $('#WorksComboBox').val();
        if ($('#WorksComboBox').val() == '' || $('#WorksComboBox').val() == null)
            $('#spanWorks').show();
        else
            $('#spanWorks').hide();
        if ($('#txtcontact').val() == '')
            $('#spancontact').show();
        else
            $('#spancontact').hide();
        if ($('#txtCompanyName').val() != '' && $('#WorksComboBox').val() != null && $('#txtcontact').val() != '') {
            $.ajax({
                url: AddClientRefrenceContactAPI,
                data: {
                    iEnvId: iEnvId,
                    iFirmId: iFirmId,
                    strTypeOfWork: strTypeOfWork,
                    Companyname: Companyname,
                    ipContactId: ipContactId,
                    iLastUpdateBy: iLastUpdateBy
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    bootbox.dialog({
                        closeButton: false,
                        message: "Client Refrence information was saved.",
                        title: "Legal Solutions Suite",
                        buttons: {
                            Yes: {
                                label: "OK"
                            }
                        }

                    })
                },
                error: function (result) {

                }
            });
            $(".ClientReferenceGrid").data("kendoGrid").dataSource.read();
            $("#txtCompanyName").val("");
            $('#WorksComboBox').data("kendoComboBox").select(-1);
            $("#txtcontact").val("");
            $("#divaddclientRefrences").hide();
        }
    }
    $scope.SearchDirectory = function (catCode, boundId, boundLabel) {
        $scope.directoryCompany = $scope.PracticeCompanyName;
        $scope.directoryCategoryCode = catCode;
        $scope.boundId = boundId;
        $scope.boundLabel = boundLabel;
        var params = { "IsDuirectoryOpenedFromPracticeArea": "True", "PracticeFirmID": localStorageService.get("FirmId") };
        commonLssService.setPopupParameters(params);
        $("#directoryWindow").html("");
        $scope.directoryWindow.unbind("activate");
        $scope.directoryWindow.refresh({
            url: "Views/Common/SearchDirectory/SearchDirectoryTemplate.htm"
        });

        $scope.directoryWindow.title("Directory Search");
        $scope.directoryWindow.bind("activate", $scope.OpenDirectorySearch);
        $scope.directoryWindow.open().center();
    }

    $scope.OpenDirectorySearch = function () {

        searchDirScope.Open(true, $scope.directoryCategoryCode !== '');
    }

    searchDirScope.$on('employee-assigned', function (event, employeeObj) {
        $("#lblContact").val(employeeObj.employeeId);
        if (employeeObj.employeeName.trim() === ',')
            $("#txtcontact").val(employeeObj.companyName);
        else
            $("#txtcontact").val(employeeObj.employeeName);
        $("#txtcontact").focus();
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
        $scope.directoryWindow.close();
        $scope.ClientReferencValidate();
    });
    $('#EmpPracticeArea').prop("disabled", true);
    $scope.DisbaleControl = function () {
        if ($scope.SearchType == 'F')
            $('#EmpPracticeArea').prop("disabled", true);
        else
            $('#EmpPracticeArea').prop("disabled", false);
    }
    angular.element(document).ready(function () {
        if (localStorageService.get("ParentScreenData") !== null) {
            //$('#layoutHeader').hide(); //Hide the layout header.
            //$('#layoutFooter').hide(); //Hide the layout footer.
            $("#lfTitle").hide();
            $("#FirmNameCombobox").val(localStorageService.get("ParentScreenData").CompanyName);
            $scope.Lookup = true;
        }
        var url = window.location.hash;
        var Ids = url.substring(url.lastIndexOf('/') + 1);
        var _popupIndicator = Ids.split(",")[0];
        if (_popupIndicator === "POPUP") {
            $('#divPracticeArea').show();
            $('#divdivisionComboBox').hide();
            $('#divLineofBusines').hide();
            $('#divLawPracticeTypeComboBox').hide();
            $('#divNationalCounselComboBox').hide();
            $('#divReginalCounselComboBox').hide();
            $('#EmpPracticeArea').prop("disabled", true);
            $scope.JurisLic = $scope.Labels.lblLicensing;



        }
        else {
            $('#divReginalCounselComboBox').show();
            $('#divNationalCounselComboBox').show();
            $('#divLawPracticeTypeComboBox').show();
            $('#divLineofBusines').show();
            $('#divdivisionComboBox').show();
            $('#divPracticeArea').hide();
            $scope.JurisLic = $scope.Labels.lblJurisdiction;
        }
        if (_popupIndicator === "POPUP") {
            $("#btnAdd").css('visibility', 'visible');
            $("#btnAdd").hide();
            $scope.ClientReferenc = 0;
            $scope.ClientReferenceGridOptions = function (dataitem) {
                var ClientReferenceGrid = jQuery.extend({}, commonLssService.lssGridConfig('LSS Per Rating Grid Export', 'ClientReferenceGrid' + dataitem.OfficeId));
                ClientReferenceGrid.detailInit = function (e) {
                    var inputData = {
                        iEnvId: localStorageService.get("userProfileData").EnvId,
                        iFirmId: e.data.EmployeeId
                    };
                }
                ClientReferenceGrid.columns = [
                  { field: "Company", title: $scope.Labels.Company },
                  { field: "Works", title: $scope.Labels.Works },
                      { field: "Contact", title: $scope.Labels.Contact }
                ];

                ClientReferenceGrid.dataSource = $scope.lawFirmclientreferenceSource;
                return ClientReferenceGrid;

            }
            $("#DivisionDetailsGrid").hide();
        }
        else {
            $("#btnAdd").show();
            $scope.ClientReferenc = 1;

            $scope.ClientReferenceGridOptions = function (dataitem) {
                var ClientReferenceGrid = jQuery.extend({}, commonLssService.lssGridConfig('LSS Per Rating Grid Export', 'ClientReferenceGrid' + dataitem.OfficeId));
                ClientReferenceGrid.detailInit = function (e) {
                    var inputData = {
                        iEnvId: localStorageService.get("userProfileData").EnvId,
                        iFirmId: e.data.EmployeeId
                    };
                }
                ClientReferenceGrid.columns = [
                  { field: "Company", title: $scope.Labels.Company },
                  { field: "Works", title: $scope.Labels.Works },
                      { field: "Contact", title: $scope.Labels.Contact },
                      { field: "", title: $scope.Labels.CotactId, template: kendo.template($("#contactTemplate").html()) }
                ];

                ClientReferenceGrid.dataSource = $scope.lawFirmclientreferenceSource;
                return ClientReferenceGrid;

            }


        }

        $scope.LawFirmDataSource = {
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        //   url: lawfirmAPI,
                        url: lawfirmActiveAPI,
                        data: {
                            envID: localStorageService.get("userProfileData").EnvId,
                            companyID: localStorageService.get("userProfileData").CompanyId,
                            companyCode: $scope.currentCompanyTypeCode
                        },
                        dataType: "json",
                        success: function (result) {
                            result.unshift({
                                "LawFirm": "0", "LawFirm": "All"
                            });


                            options.success(result);
                            $('#FirmNameCombobox').data("kendoComboBox").list.width("auto");


                        },
                        error: function (result) { options.error(result); }
                    });
                }
            }

        };


        $scope.LawFirmComboBoxDataBound = function () {
            if ($scope.disableLawfirm) {

                $('#FirmNameCombobox').data("kendoComboBox").select(function (dataItem) {
                    return dataItem.LawFirm == localStorageService.get("userProfileData").CompanyName;
                });
            }
        }

        if ($scope.disableLawfirm == true) {
            $scope.SearchType = 'L';
            $scope.DisplayType = 'E';
            $scope.disableClass = true;

            //   $('#FirmNameCombobox').css('color', '#a09e9e');
        }
        else {
            $scope.SearchType = 'F';
            $scope.DisplayType = 'B';
            $scope.disableClass = false;
        }
    });

    //$scope.adjustGridWidth = function () {
    //    $scope.adjustGridWidthValue("#theFirmGrid");
    //    $scope.adjustGridWidthValue("#theLawGrid");
    //};

    //$scope.adjustGridWidthValue = function (gridId) {
    //    let grid = $(gridId).data("kendoGrid");

    //    if (grid.options.scrollable) {
    //        grid.thead.closest("table").css({ "min-width": '100%' });
    //    }
    //    grid.tbody.closest("table").css({ "min-width": '100%' });
    //};

    //$scope.toggleFilter = function () {
    //    $("#wrapper").toggleClass("toggled");
    //    $scope.adjustGridWidth();
    //};

    //$scope.closeFilter = function () {
    //    $("#wrapper").addClass("toggled");
    //    $scope.adjustGridWidth();
    //};
}]);
