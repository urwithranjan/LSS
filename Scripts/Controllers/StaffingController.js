lssMvcApp.controllerProvider.register("StaffingCtrl", ['$scope', '$http', '$timeout', 'commonLssService', '$route', '$templateCache', function ($scope, $http, $timeout, commonLssService, $route, $templateCache) {
    updateTokens();
   
    $scope.$on("fieldSettingsLoaded", function (e, labels, pageKey) {
        if (pageKey != "MATPL")
            return;
        commonLssService.setTitle("Staffing");
        var _matterId = localStorageService.get("MatterId");
        var _envid = localStorageService.get("userProfileData").EnvId;
        var _empid = localStorageService.get("userProfileData").EmployeeId;
        var _MatterStatus = localStorageService.get("MatterStatus");
        var _UserEmailAddress = localStorageService.get("userProfileData").UserEmail;
        var _ClaimNumber = localStorageService.get("ClaimNumber");
        var _MatterName = localStorageService.get("MatterName");
        var _VersionNumber;
        $scope.AllowMatterRateEditableInStaffingFirmSide = "N";
        var IsPageEditable = false;
        $scope.hideLoading = false;
        //$scope.PageRequired = true;
        commonLssService.updateFieldSettingsWithMatterInfo("", "");
        var systemParentCoOptions = commonLssService.getSystemParentCompanyOptions();
        if (systemParentCoOptions[0].AllowMatterRateEditableInStaffingFirmSide == "Y") 
        {
            $scope.AllowMatterRateEditableInStaffingFirmSide = "Y"
        }
        $scope.CompanyTypeCode = localStorageService.get("userProfileData").CompanyTypeCode;
        $scope.Labels = commonLssService.getCurrentLabels();
       
        if ($scope.CompanyTypeCode == "L") {
            $scope.TitleMessage = $scope.Labels.LawfirmTitleMsg;
            $scope.SubStsToolTip = $scope.Labels.LFSubToolTip;
        }
        else if ($scope.CompanyTypeCode == "D") {
            $scope.TitleMessage = $scope.Labels.DivisionTitleMsg;
            $scope.SubStsToolTip = $scope.Labels.DivSubToolTip;
        }

        if (_MatterStatus == 'Closed') {
            bootbox.dialog({
                message: $scope.Labels.StaffmsgForClosedMatters,
                title: $scope.Labels.MsgTitle,
                buttons: {
                    Ok: {
                        label: "OK",
                        callback: function () {
                        }
                    }
                }
            });
        }

        CustomiseScreen();
        function GetActualStatus(status) {
            switch (status) {
                case "Pending":
                    $scope.GlobalPlanStatus = $scope.Labels.Staff_Pend;
                    break;
                case "Submitted":
                    if ($scope.CompanyTypeCode == "L") {
                        $scope.GlobalPlanStatus = $scope.Labels.LFPending;
                    }
                    else if ($scope.CompanyTypeCode == "D") {
                        $scope.GlobalPlanStatus = $scope.Labels.DPending;
                    }
                    break;
                case "Consult":
                    $scope.GlobalPlanStatus = $scope.Labels.Staff_Consult;
                    break;
                case "Agree":
                    $scope.GlobalPlanStatus = $scope.Labels.Staff_Agree;
                    break;
            }
            return $scope.GlobalPlanStatus;
        }
        function CustomiseScreen() {
            var response = $.ajax({
                url: getstaffingscreencustomisationAPI,
                data: {
                    EnvId: _envid,
                    MatterId: _matterId,
                    MatterStatus: _MatterStatus,
                    CompanyTypeCode: $scope.CompanyTypeCode
                },
                async: false,
                cache: false,
                dataType: "json",
                success: function (result) {
                    $scope.PageRequired = result.IsPageRequired;
                    $scope.SubmissionStatus = result.SubmissionStatus;
                    $scope.SubStsToolTip = $scope.SubStsToolTip + $scope.SubmissionStatus;
                    $scope.GlobalPlanStatus = GetActualStatus(result.GlobalPlanStatus);
                    _VersionNumber = result.VersionNumber;
                    IsPageEditable = result.IsPageEditable;
                    $scope.ShowAvailTKGrid = result.IsAvailableTKGridVisible;
                    $scope.ShowSubmitbtn = result.IsSubmitBtnVisible;
                    $scope.IsSavebtnEnabled = result.IsSaveBtnVisible;
                    $scope.ShowGlblSavebutton = result.IsGlblSaveBtnVisible;
                    $scope.ShowPlanStatusbutton = result.IsGlblSaveBtnVisible;
                    $scope.IsPlanbtnEnabled = $scope.IsSavebtnEnabled;
                    $scope.ShowNewVersionbtn = result.IsNewVersBtnVisible;
                    $scope.IsAssignBtnEnabled = result.IsAssignBtnEnabled;
                    $scope.IsRemoveBtnEnabled = result.IsRemoveBtnEnabled;
                    $scope.IsReviewBtnEnabled = result.IsReviewBtnEnabled;
                    $scope.IsLeadAttorneyEnabled = result.IsLeadAttorneyEnabled;
                    //$scope.IsMatterRateEnabled = result.IsMatterRateEnabled;
                    //$scope.IsMatterRateEnabled = false; //Changes have been requested to permanently disallow rate changes // LSS- 4711
                    // $scope.$apply();
                }

            });
        }

        $scope.AssignedTimeKeeperGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Assigned Timekeeper Grid Export', 'AssignedTimeKeeperGrid'));

        $scope.LoadAssignedTimeKeeperGrid = new kendo.data.DataSource({
            // type: "json",
            requestStart: timekeeperGridProgressStartLoading,
            requestEnd: timekeeperGridProgressStopLoading,
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getdivstaffingdetailsAPI,
                        dataType: "json",
                        data: {
                            EnvId: _envid,
                            MatterId: _matterId
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            if ($scope.AllowMatterRateEditableInStaffingFirmSide == "Y" && $scope.CompanyTypeCode == "L" && $scope.SubmissionStatus == "Being Prepared") {
                                $("#AssignedTimeKeeperGrid").data("kendoGrid").setOptions({ editable: true });
                            }
                            setTimeout(function () {
                                options.success(result);
                            }, 500);
                        },
                        error: function (result) {
                            alert(result);
                        }
                    });
                }
            },
            pageSize: $scope.AssignedTimeKeeperGridOptions.pageable.pageSize,
            schema: {
                model: {
                    id: "Timekeeper",
                    fields: {
                        Review: { editable: $scope.IsReviewBtnEnabled, nullable: false },
                        LeadInd: { editable: $scope.IsLeadAttorneyEnabled, nullable: false },
                        Timekeeper: { editable: false, nullable: false },
                        Employee_Id: { editable: false, nullable: false },
                        Category: { editable: false, nullable: false },
                        Base_Rate: { editable: false, nullable: false, type: "number" },
                        Matter_Rate: { editable: true, nullable: false, type: "number" }
                    }
                }
            }
        });

        $scope.GetReviewStatus = function (obj) {
            var dataitem = obj.dataItem;
            switch (dataitem.Review) {
                case $scope.Labels.DPending:
                    dataitem.set('Review', $scope.Labels.Staff_Consult);
                    break;
                case "Pending":
                    dataitem.set('Review', $scope.Labels.Staff_Consult);
                    break;
                case $scope.Labels.Staff_Consult:
                    dataitem.set('Review', $scope.Labels.Staff_Agree);
                    break;
                case $scope.Labels.Staff_Agree:
                    dataitem.set('Review', $scope.Labels.Staff_Consult);
                    break;
            }
            //Update Global button status as well
            var grid = $("#AssignedTimeKeeperGrid").data("kendoGrid");
            var flag = true;
            var temp;
            var change = true;
            var PlanStatus;
            angular.forEach(grid.dataSource.data(), function (value, key) {
                if (flag) {
                    temp = value.Review;
                    flag = false;
                }
                if (value.Review != temp) {
                    change = false;
                }
            });

            if (change) {
                switch (temp) {
                    case $scope.Labels.Staff_Consult:
                        PlanStatus = $scope.Labels.Staff_Consult;
                        $("#btnPlanStatus").css({ "background-color": "#ffe6b3", "color": "black" });
                        break;
                    case $scope.Labels.Staff_Agree:
                        PlanStatus = $scope.Labels.Staff_Agree;
                        $("#btnPlanStatus").css("background-color", "#00cc00");
                        break;
                }
            }
            else {
                PlanStatus = $scope.Labels.Staff_Consult;
                $("#btnPlanStatus").css({ "background-color": "#ffe6b3", "color": "black" });
            }

            $scope.GlobalPlanStatus = PlanStatus;
        }

        $scope.ApproveGlobalStatus = function () {
            var griddata = $("#AssignedTimeKeeperGrid").data("kendoGrid").dataSource.data();
            var PlanStatus;
            for (var i = 0; i < griddata.length; i++) {
                var currentDataItem = griddata[i];
                switch ($scope.GlobalPlanStatus) {
                    case $scope.Labels.DPending:
                        PlanStatus = $scope.Labels.Staff_Consult;
                        $("#btnPlanStatus").css({ "background-color": "#ffe6b3", "color": "black" });
                        break;
                    case $scope.Labels.Staff_Consult:
                        PlanStatus = $scope.Labels.Staff_Agree;
                        $("#btnPlanStatus").css("background-color", "#00cc00");
                        break;
                    case $scope.Labels.Staff_Agree:
                        PlanStatus = $scope.Labels.Staff_Consult;
                        $("#btnPlanStatus").css({ "background-color": "#ffe6b3", "color": "black" });

                        break;
                }
                currentDataItem.set('Review', PlanStatus);
            }
            $scope.GlobalPlanStatus = PlanStatus;
        }


        $scope.UpdateLeadAttorney = function (obj) {
            var dataitem = obj.dataItem;
            $.ajax({
                url: updateleadattorneyAPI,
                dataType: "json",
                data: {
                    EnvId: _envid,
                    TKId: dataitem.Employee_Id,
                    MatterId: _matterId,
                    EmpId: _empid
                },
                async: false,
                cache: false,
                success: function (result) {
                    $scope.LoadAssignedTimeKeeperGrid.read();
                },
                error: function (result) {
                    alert(result);
                }
            });
        }

        $scope.AssignedTimeKeeperGridOptions.dataSource = $scope.LoadAssignedTimeKeeperGrid;
        $scope.AssignedTimeKeeperGridOptions.autoBind = true;
        $scope.AssignedTimeKeeperGridOptions.columns = [
            { field: "Review", title: $scope.Labels.AsgnTK_Review, template: kendo.template($("#reviewtemplate").html()) },
            { field: "LeadInd", title: $scope.Labels.AsgnTK_Lead_Atny, template: kendo.template($("#leadtemplate").html()), editor: LeadIndRadioEditor },
            { field: "Timekeeper", title: $scope.Labels.AsgnTK_Timekeeper, template: '<a href="##" ng-click="ShowTimeKeeper(#=Employee_Id#)">#=Timekeeper#</a>' },
            { field: "Employee_Id", hidden: true, menu: false },
            { field: "Category", title: $scope.Labels.AsgnTK_Category },
            { field: "Base_Rate", title: $scope.Labels.AsgnTK_Base_Rate, format: "{0:c}" },
            { field: "Matter_Rate", title: $scope.Labels.AsgnTK_Matter_Rate, format: "{0:c}" },
            { field: "", template: kendo.template($("#commandtemplate").html()) }
        ];
        //$scope.AssignedTimeKeeperGridOptions.editable = true;
       
        $scope.AssignedTimeKeeperGridOptions.dataBound = function (e) {
            commonLssService.CheckGrid('LSS Assigned Timekeeper Grid Export', 'AssignedTimeKeeperGrid');
        }

        function timekeeperGridProgressStopLoading() {
            $timeout(function () {
                var gridElement = $("#AssignedTimeKeeperGrid");
                if (typeof gridElement[0].getElementsByClassName('k-icon k-plus')[0] != 'undefined') {
                    gridElement[0].getElementsByClassName('k-icon k-plus')[0].removeAttribute("href");
                }
                kendo.ui.progress(gridElement, false);
            }, 500);
        };

        function timekeeperGridProgressStartLoading() {
            var gridElement = $("#AssignedTimeKeeperGrid");
            kendo.ui.progress(gridElement, true);
        };

        $scope.AvailableTimeKeeperGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Available Timekeeper Grid Export', 'AvailableTimeKeeperGrid1'));

        $scope.LoadAvailableTimeKeeperGrid = new kendo.data.DataSource({
            // type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getlfstaffingdetailsAPI,
                        dataType: "json",
                        data: {
                            EnvId: _envid,
                            MatterId: _matterId
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            setTimeout(function () {
                                options.success(result);
                            }, 500);
                        },
                        error: function (result) {
                            alert(result);
                        }
                    });
                }
            },
            pageSize: $scope.AvailableTimeKeeperGridOptions.pageable.pageSize,
            schema: {
                model: {
                    id: "Timekeeper",
                    fields: {
                        Timekeeper: { editable: false, nullable: false },
                        Employee_Id: { editable: false, nullable: false },
                        Category: { editable: false, nullable: true },
                        Base_Rate: { editable: false, nullable: true, type: "number" }
                    }
                }
            }
        });

        $scope.AvailableTimeKeeperGridOptions.dataSource = $scope.LoadAvailableTimeKeeperGrid;
        $scope.AvailableTimeKeeperGridOptions.autoBind = true;
        $scope.AvailableTimeKeeperGridOptions.columns = [{ field: "Timekeeper", title: $scope.Labels.AvlbTK_Timekeeper, template: '<a href="##" ng-click="ShowTimeKeeper(#=Employee_Id#)">#=Timekeeper#</a>' },
        { field: "Employee_Id", hidden: true, menu: false,
attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"}},
        { field: "Category", title: $scope.Labels.AvlbTK_Category },
        { field: "Base_Rate", title: $scope.Labels.AvibTK_Base_Rate, format: "{0:n2}",
            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"} },
        { template: kendo.template($("#addtemplate").html()) }
        ];
        $scope.AvailableTimeKeeperGridOptions.editable = {
            mode: "inline"
        };

        function LeadIndRadioEditor(container, options) {
            setTimeout(function () {
                $scope.AssignedTimeKeeperGrid.closeCell();
            });
        }

        $scope.RemoveTimeKeeperFromStaff = function (obj) {
            var dataitem = obj.dataItem;
            if (dataitem.LeadInd == 'Y') {
                showLssNotification("", $scope.Labels.RemoveStaffMsg, 'warning');
                //bootbox.alert({ message: $scope.Labels.RemoveStaffMsg, title: $scope.Labels.StaffTitle_Warning });
                return;
            }
            $.ajax({
                url: removestaffmemberAPI,
                dataType: "json",
                data: {
                    EnvId: _envid,
                    TKId: dataitem.Employee_Id,
                    MatterId: _matterId,
                    RateId: 0,
                    EmpId: _empid
                },
                async: false,
                cache: false,
                success: function (result) {
                    $scope.LoadAvailableTimeKeeperGrid.read();
                    $scope.LoadAssignedTimeKeeperGrid.read();
                },
                error: function (result) {
                    alert(result);
                }
            });

        }

        $scope.AddTimeKeeperToStaff = function (obj) {
            var dataitem = obj.dataItem;
            $.ajax({
                url: addstaffmemberAPI,
                dataType: "json",
                data: {
                    EnvId: _envid,
                    TKId: dataitem.Employee_Id,
                    MatterId: _matterId,
                    TKCatId: dataitem.Cat_Cd,
                    TKHRRate: dataitem.Base_Rate,
                    EmpId: _empid
                },
                async: false,
                cache: false,
                success: function (e) {
                    $scope.LoadAvailableTimeKeeperGrid.read();
                    $scope.LoadAssignedTimeKeeperGrid.read();
                },
                error: function (e) {
                    alert(result);
                }
            });
        }

        $scope.SubmitStaffingDetails = function () {
            var griddata = $("#AssignedTimeKeeperGrid").data("kendoGrid").dataSource.data();
            var LeadAttoney = false;
            $.each(griddata, function (index, item) {
                if (item.LeadInd == 'Y')
                    LeadAttoney = true;
            });
            if (!LeadAttoney) {
                bootbox.dialog({
                    message: $scope.Labels.SubmitLeadAttMsg,
                    title: 'Message',
                    buttons: {
                        OK: {
                            label: 'OK'
                        }
                    }
                });
            }
            else {
                bootbox.dialog({
                    message: $scope.Labels.SubmitStaffMsg,
                    title: $scope.Labels.StaffTitle_Question,
                    buttons: {
                        Yes: {
                            label: $scope.Labels.StaffMsg_Yes,
                            callback: function () {
                                if ($scope.CompanyTypeCode == "D") {
                                    $scope.GlblSaveStaffingDetails(true);
                                    if (AtleastOnePending() == "true") {
                                        showLssNotification("", $scope.Labels.AtleastOnePendingMsg, 'warning');
                                        //bootbox.alert({ message: $scope.Labels.AtleastOnePendingMsg, title: $scope.Labels.StaffTitle_Warning });
                                        return;
                                    }
                                    else {
                                        UpdateSubmissionStatus();
                                    }
                                }
                                else if ($scope.CompanyTypeCode == "L") {
                                    UpdateSubmissionStatus();
                                }
                            }
                        },
                        NO: {
                            label: $scope.Labels.StaffMsg_No
                        }
                    }
                });
            }
        }

        function UpdateSubmissionStatus() {
            localStorageService.add('saveflag', 'Y');
            $scope.hideLoading = true;
            $.ajax({
                url: updatesubmissionstatusAPI,
                dataType: "json",
                data: {
                    EnvId: _envid,
                    MatterId: _matterId,
                    EmpId: _empid,
                    CompanyTypeCode: $scope.CompanyTypeCode,
                    UserEmailAddress: _UserEmailAddress,
                    MatterName: _MatterName,
                    ClaimNumber: _ClaimNumber,
                    VersionNumber: _VersionNumber,
                    status: $scope.GlobalPlanStatus,
                    firmID: localStorageService.get("_firmId"),//LSS-970
                    eventTypeID: localStorageService.get("EventTypeIdLive")//LSS-970
                },
                async: true,
                cache: false,
                success: function (e) {
                    var sOutputMsg = GenerateOutputMsg(e)
                    showLssNotification('', sOutputMsg, 'success');
                    var errorMessage = e.split("|");
                    if ($scope.CompanyTypeCode == "L") {
                        if (errorMessage[6].trim() != "") {
                            var msg = "<br/>" + errorMessage[6];
                            showLssMessage($scope.Labels.LegalSolutionsSuite, "Data Exchange Failed." + msg, "warning", true);
                        }
                    }
                    else if (errorMessage[16].trim() != "") {
                        var msg = "<br/>" + errorMessage[16];
                        showLssMessage($scope.Labels.LegalSolutionsSuite, "Data Exchange Failed." + msg, "warning", true);
                    }
                    $scope.LoadAssignedTimeKeeperGrid.read();
                    RefreshScreen();
                    $scope.hideLoading = false;
                },
                error: function (e) {
                    alert(e);
                }
            });
        }

        function GenerateOutputMsg(msgdata) {
            var sOutputMsg = "";
            msgdata = msgdata.split("|");
            //Lss-8504 start
            if ($scope.CompanyTypeCode == "D") {
                if (msgdata[0].toLowerCase() == "true")
                    sOutputMsg = $scope.Labels.MATPL_DOCSUCCSUBMSG;
                sOutputMsg = sOutputMsg + " " + $scope.Labels.MATPL_DOCREVMSG + " " + msgdata[1] + ". ";
                if (msgdata[3].toLowerCase() == "true")
                    sOutputMsg = sOutputMsg + " " + $scope.Labels.MATPL_DOCNOTMSG + " " + msgdata[4] + " [" + msgdata[5] + "]";
                else if ((msgdata[2].toLowerCase() == "true") && msgdata[6] !== "")
                    sOutputMsg = sOutputMsg + " " + $scope.Labels.MATPL_DOCUNABLENOTMSG + " " + "<br/>" + msgdata[6];
                else if (msgdata[2].toLowerCase() == "true")
                    sOutputMsg = sOutputMsg + " " + $scope.Labels.MATPL_DOCUNABLENOTMSG;
                else
                    sOutputMsg = sOutputMsg + " " + $scope.Labels.MATPL_EMAILOFFMSG;

                sOutputMsg = sOutputMsg + "<br/><br/>";
                if (msgdata[15].toLowerCase() == "true")
                    sOutputMsg = sOutputMsg + " " + " An email was sent to  '" + msgdata[4] + "' [" + msgdata[5] + "] with the document attached.";
                if ((msgdata[7].toLowerCase() == "true") && (msgdata[8].toLowerCase() == "true") && (msgdata[12].toLowerCase() == "true") && (msgdata[13] == ""))  //Lss-8504 To resolve Error while sending mail to claim handler with email attached
                    sOutputMsg = sOutputMsg + " " + $scope.Labels.MATPL_DOCATTACHEMAILMSG1 + "  '" + msgdata[9] + "' [" + msgdata[10] + "]" + " " + $scope.Labels.MATPL_DOCATTACHEMAILMSG2; //Lss-8504 removing msgdata[11]. It appends extra [True] on staff approval screen
                else if (msgdata[7].toLowerCase() == "false")
                    sOutputMsg = sOutputMsg + " " + $scope.Labels.MATPL_EMAILOFFMSG;
                else if ((msgdata[12].toLowerCase() == "false") && msgdata[13] !== "")
                    sOutputMsg = sOutputMsg + " " + $scope.Labels.MATPL_NOEMAILCLAIMHANDLERMSG + " " + "<br/>" + msgdata[13];
                else if (msgdata[12].toLowerCase() == "false")
                    sOutputMsg = sOutputMsg + " " + $scope.Labels.MATPL_NOEMAILCLAIMHANDLERMSG;
                else
                    sOutputMsg = sOutputMsg + " " + $scope.Labels.MATPL_EMAILCLAIMHANDLEROFFMSG;
            }
            else {
                sOutputMsg = $scope.Labels.MATPL_DOCSUBMSG;
                if (msgdata[1].toLowerCase() == "true")
                    sOutputMsg = sOutputMsg + " " + $scope.Labels.MATPL_DOCNOTMSG + " " + msgdata[2] + " [" + msgdata[3] + "]";
                else if ((msgdata[0].toLowerCase() == "true") && (msgdata[4] !== ""))
                    sOutputMsg = sOutputMsg + " " + $scope.Labels.MATPL_DOCUNABLENOTMSG + " " + "<br/>" + msgdata[4];
                else if (msgdata[0].toLowerCase() == "true")
                    sOutputMsg = sOutputMsg + " " + $scope.Labels.MATPL_DOCUNABLENOTMSG;
                else
                    sOutputMsg = sOutputMsg + " " + $scope.Labels.MATPL_EMAILOFFMSG;

                sOutputMsg = sOutputMsg + "<br />" + "<br />" + msgdata[5];
            }
            //Lss-8504 end
            return sOutputMsg;
        }

        function AtleastOnePending() {
            var result = $.ajax({
                url: atleastonependingAPI,
                dataType: "json",
                data: {
                    EnvId: _envid,
                    MatterId: _matterId,
                },
                async: false,
                cache: false,
                success: function (e) {
                },
                error: function (e) {
                    alert(result);
                }
            });

            return result.responseText;
        }

        $scope.SaveStaffDetails = function (obj, fromGlblSave) {

            var dataitem;
            localStorageService.add('saveflag', 'Y');
            if (fromGlblSave)
                dataitem = obj;
            else
                dataitem = obj.dataItem;
            $scope.hideLoading = true;
            $.ajax({
                url: savestaffingdetailsAPI,
                dataType: "json",
                data: {
                    EnvId: _envid,
                    EmpId: _empid,
                    MatterId: _matterId,
                    TKId: dataitem.Employee_Id,
                    MatterRateId: dataitem.Matter_Rate_Id,
                    MatterRate: dataitem.Matter_Rate,
                    ReviewStatus: dataitem.Review,
                    CompanyTypeCode: $scope.CompanyTypeCode
                },
                async: false,
                cache: false,
                success: function (result) {
                   //RefreshScreen();
                    $scope.hideLoading = false;
                },
                error: function (result) {
                    alert(result);
                }
            });
        }

        $scope.GlblSaveStaffingDetails = function (savedFromSubmit) {
            var griddata = $("#AssignedTimeKeeperGrid").data("kendoGrid").dataSource.data();
            $.each(griddata, function (index, item) {
                $scope.SaveStaffDetails(item, true);
            });
            if (!savedFromSubmit)
                showLssNotification('', $scope.Labels.StaffSaveMsg, 'success');
            //bootbox.alert({ message: $scope.Labels.StaffSaveMsg, title: $scope.Labels.MsgTitle });
        }

        $scope.AddNewVersion = function () {
            bootbox.dialog({
                message: $scope.Labels.NewVersionMsg,
                title: $scope.Labels.StaffTitle_Question,
                buttons: {
                    Yes: {
                        label: $scope.Labels.StaffMsg_Yes,
                        callback: function () {
                            $scope.hideLoading = true;
                            $.ajax({
                                url: addnewversionAPI,
                                dataType: "json",
                                data: {
                                    EnvId: _envid,
                                    MatterId: _matterId,
                                    EmpId: _empid,
                                    SubmissionStatus: $scope.SubmissionStatus
                                },
                                async: false,
                                cache: false,
                                success: function (result) {
                                    RefreshScreen();
                                    $scope.LoadAvailableTimeKeeperGrid.read();
                                    $scope.LoadAssignedTimeKeeperGrid.read();
                                    $scope.hideLoading = false;
                                },
                                error: function (result) {
                                    alert(result);
                                }
                            });

                        }
                    },
                    NO: {
                        label: $scope.Labels.StaffMsg_No
                    }
                }
            });
        }

        function RefreshScreen() {
            CustomiseScreen();
            $scope.selectedType = $scope.SubmissionStatus;
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }
        }


        $scope.NotesWindow;
        $scope.AddNotes = function () {
            var _url = returnAppUrl(true) + "/Views/Matter/Matter/Notes.html?POPUP=true";
            var params = { "popupIndicator": "POPUP"};
            commonLssService.setPopupParameters(params);
            commonLssService.showInModalWindow($("#NotesWindow"), $scope.NotesWindow, $scope.Labels.lblCommonAdd, _url, $(window).width() - 500 + "px", $(window).height() - 120 + "px", null, null);
        };

        $scope.ShowTimeKeeper = function (empId) {
            var _url = returnAppUrl(true) + "/Views/Matter/MatterInformation/StaffTimeKeeper.html?POPUP=true";
            var params = { "empId": empId }
            commonLssService.setPopupParameters(params);
            commonLssService.showInModalWindow($("#dlgTimeKeeper"), $scope.dlgTimeKeeper, "Lawyer Profile", _url, $(window).width() - 300 + "px", $(window).height() - 200 + "px", null, null);
        }
        //$(".vwpanel-close").click(function () {
        //    var currentPageTemplate = $route.current.templateUrl;
        //    $templateCache.remove(currentPageTemplate);
        //    $route.reload();

        //});

        $scope.CancelClick = function () {
            $(".vwpanel").find(".vwpanel-close").trigger("click");


        }


    });

}]);