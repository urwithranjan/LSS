var profileData = localStorageService.get("userProfileData");

lssMvcApp.controllerProvider.register("ClnMatter", ['$scope', '$location', 'commonLssService', '$filter', function ($scope, $location, commonLssService, $filter) {
    updateTokens();
    $scope.$on("fieldSettingsLoaded", function (e, labels) { 
        commonLssService.setTitle("Clone Matter");

        //Initialising the URL, MatterId, and FirmId
        var url = window.location.hash;
        var Ids = url.substring(url.lastIndexOf('/') + 1);
        var _matterId = Ids.split(",")[0];
        var _firmId = Ids.split(",")[1];

        $scope.Clone = commonLssService.getCurrentLabels();
        $scope.HeaderName = $scope.Clone.HeaderName;
        $scope.LabelCMName = $scope.Clone.LabelCMName;
        $scope.ButtonCMName = $scope.Clone.ButtonCMName;
        $scope.HeadingCloneMatter = $scope.Clone.HeadingCloneMatter;
        $scope.hideLoading = true;
        //$scope.Clone.MatterAlreadyExistMsg = $scope.Clone.MatterAlreadyExistMsg.replace("Division/Division Office", $("#DivisionAndOffice option:selected").text())


        //Initialising the OccuranceId

        //Initialising the OccuranceId
        var _matOccId = $.ajax({
            url: getOccurrenceIdUsingMatterIdAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                matterId: _matterId
            },
            async: false,
        }).responseText.replace(/['"]+/g, '');

        $('#CloneMat').keypress(function (event) {
            if (event.keyCode == 13) {
                event.preventDefault();
                $scope.clonematterforinputs();
            }
        });
	
        //Clone Matter Button Click Starts here
        $scope.clonematterforinputs = function (type) {
            var validator = $("#Clonematter").kendoValidator().data("kendoValidator");
            if (validator.validate()) {
                $scope.hideLoading = false;
                //stats here
                $.ajax({
                    url: getMatterInfoAPI,
                    data: {
                        matterId: _matterId,
                        firmId: _firmId,
                        useCache: false
                    },
                    dataType: "json",
                    success: function (e) {
                        var sClaimantIds = "";
                        var IsMatterAlreadyExist = false;
                        if (e.MatterClaimantsInfo.length > 0) {
                            for (var i = 0; i < e.MatterClaimantsInfo.length; i++) {
                                if (i == 0)
                                    sClaimantIds = e.MatterClaimantsInfo[i].ClaimantId;
                                else
                                    sClaimantIds = sClaimantIds + "~" + e.MatterClaimantsInfo[i].ClaimantId;
                            }
                        }

                        //check Matter Already Exists
                        $.ajax({
                            url: CheckMatterAlreadyExistAPI,
                            data: {
                                iEnvId: profileData.EnvId,
                                MatterName: $scope.clonedMatterName
                            },
                            dataType: "json",
                            async: false,
                            success: function (result) {
                                var _isMatterExist = result.split(";")[0];
                                if (_isMatterExist === "Y") {
                                    IsMatterAlreadyExist = true;
                                    $scope.Clone.MatterAlreadyExistMsg = $scope.Clone.MatterAlreadyExistMsg.replace("Division/Division Office", result.split(";")[1]);
                                }
                                $scope.hideLoading = true;
                                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                    $scope.$apply();
                                }
                            },
                            error: function (e) {
                                $scope.hideLoading = true;
                                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                    $scope.$apply();
                                }
                            }
                        });
                        var grid = $("#ClnMatterGrid").data("kendoGrid");
                        $scope.strFiles = "";
                        if (grid.dataSource.data().length > 0) {
                            var checkedBoxesData = $filter('filter')(grid.dataSource.data(), {
                                'isChecked': true
                            });

                            angular.forEach(checkedBoxesData, function (value, key) {
                                $scope.strFiles = $scope.strFiles + value.FilesId.toString() + "~";
                            });
                        }
                        if ($scope.strFiles != "") {
                            $scope.strFiles = $scope.strFiles.slice(0, -1);
                            bootbox.dialog({
                                message: $scope.Clone.lblMsgCnfm,
                                title: $scope.Clone.LegalSolutionsSuite,
                                buttons: {
                                    Yes: {
                                        label: "Yes",
                                        callback: function () {
                                            if (IsMatterAlreadyExist == true) {
                                                bootbox.dialog({
                                                    message: $scope.Clone.MatterAlreadyExistMsg,
                                                    title: $scope.Clone.LegalSolutionsSuite,
                                                    buttons: {
                                                        Yes: {
                                                            label: "Yes",
                                                            callback: function () {
                                                                clonemtr(sClaimantIds, e.MatterData.DivisionId, e.MatterData.DivisionOfficeId, e.MatterVenueInfo.CountryDetails.SelectedItem, e.MatterVenueInfo.JurisTypeDetails.SelectedItem, e.adrTypecd, e.MatterVenueInfo.StateProvDetails.SelectedItem, e.MatterVenueInfo.DistrictDetails.SelectedItem, e.MatterVenueInfo.CountyDetails.SelectedItem, e.MatterVenueInfo.JudgeId, e.MatterVenueInfo.DocketNo, e.MatterVenueInfo.Caption, e.MatterVenueInfo.CourtDetails.SelectedItem, _matterId, e.MatterData.AssignedAuditor[0].AuditorId, e.claimSplitInd);
                                                            }
                                                        },
                                                        NO: {
                                                            label: "No"
                                                        }
                                                    }
                                                });
                                            }
                                            else {
                                                clonemtr(sClaimantIds, e.MatterData.DivisionId, e.MatterData.DivisionOfficeId, e.MatterVenueInfo.CountryDetails.SelectedItem, e.MatterVenueInfo.JurisTypeDetails.SelectedItem, e.adrTypecd, e.MatterVenueInfo.StateProvDetails.SelectedItem, e.MatterVenueInfo.DistrictDetails.SelectedItem, e.MatterVenueInfo.CountyDetails.SelectedItem, e.MatterVenueInfo.JudgeId, e.MatterVenueInfo.DocketNo, e.MatterVenueInfo.Caption, e.MatterVenueInfo.CourtDetails.SelectedItem, _matterId, e.MatterData.AssignedAuditor[0].AuditorId, e.claimSplitInd);
                                            }
                                        }
                                    },
                                    NO: {
                                        label: "No"
                                    }
                                }
                            });
                        }
                        else {
                            if (IsMatterAlreadyExist == true) {
                                bootbox.dialog({
                                    message: $scope.Clone.MatterAlreadyExistMsg,
                                    title: $scope.Clone.LegalSolutionsSuite,
                                    buttons: {
                                        Yes: {
                                            label: "Yes",
                                            callback: function () {
                                                clonemtr(sClaimantIds, e.MatterData.DivisionId, e.MatterData.DivisionOfficeId, e.MatterVenueInfo.CountryDetails.SelectedItem, e.MatterVenueInfo.JurisTypeDetails.SelectedItem, e.adrTypecd, e.MatterVenueInfo.StateProvDetails.SelectedItem, e.MatterVenueInfo.DistrictDetails.SelectedItem, e.MatterVenueInfo.CountyDetails.SelectedItem, e.MatterVenueInfo.JudgeId, e.MatterVenueInfo.DocketNo, e.MatterVenueInfo.Caption, e.MatterVenueInfo.CourtDetails.SelectedItem, _matterId, e.MatterData.AssignedAuditor[0].AuditorId, e.claimSplitInd);
                                            }
                                        },
                                        NO: {
                                            label: "No"
                                        }
                                    }
                                });
                            }
                            else {
                                clonemtr(sClaimantIds, e.MatterData.DivisionId, e.MatterData.DivisionOfficeId, e.MatterVenueInfo.CountryDetails.SelectedItem, e.MatterVenueInfo.JurisTypeDetails.SelectedItem, e.adrTypecd, e.MatterVenueInfo.StateProvDetails.SelectedItem, e.MatterVenueInfo.DistrictDetails.SelectedItem, e.MatterVenueInfo.CountyDetails.SelectedItem, e.MatterVenueInfo.JudgeId, e.MatterVenueInfo.DocketNo, e.MatterVenueInfo.Caption, e.MatterVenueInfo.CourtDetails.SelectedItem, _matterId, e.MatterData.AssignedAuditor[0].AuditorId, e.claimSplitInd);
                            }
                        }
                    },
                    error: function (e) {
                        showLssMessage("Clone Matter", e, "");

                    }
                });
            }
        };
        SetFocus('CloneMat', 1000, 1);
        function clonemtr(sClaimantIds, divisionId, divisionofficeId, countrycd, jurisdictionTypecd, adrTypecd, stateId, districtId, countyId, judgeId, docketNo, caption, court, relatedmatterId, assignedAuditor, claimSplitInd) {
            $scope.hideLoading = false;
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

            $.ajax({
                url: cloneMatterAPI,
                data: {
                    iEnvId: localStorageService.get("userProfileData").EnvId,
                    sClaimantIds: (sClaimantIds == 'undefined' || sClaimantIds == '' || sClaimantIds == null) ? "" : sClaimantIds,
                    divisionId: (divisionId == 'undefined' || divisionId == '' || divisionId == null) ? 0 : divisionId,
                    divisionofficeId: (divisionofficeId == 'undefined' || divisionofficeId == '' || divisionofficeId == null) ? 0 : divisionofficeId,
                    matterName: $scope.clonedMatterName,
                    occurrenceId: _matOccId,
                    countrycd: (countrycd == 'undefined' || countrycd == '' || countrycd == null) ? "" : countrycd,
                    jurisdictionTypecd: (jurisdictionTypecd == 'undefined' || jurisdictionTypecd == '' || jurisdictionTypecd == null) ? "" : jurisdictionTypecd,
                    adrTypecd: (adrTypecd == 'undefined' || adrTypecd == '' || adrTypecd == null) ? "" : adrTypecd,
                    stateId: (stateId == 'undefined' || stateId == '' || stateId == null) ? 0 : stateId,
                    districtId: (districtId == 'undefined' || districtId == '' || districtId == null) ? 0 : districtId,
                    countyId: (countyId == 'undefined' || countyId == '' || countyId == null) ? 0 : countyId,
                    judgeId: (judgeId == 'undefined' || judgeId == '' || judgeId == null) ? 0 : judgeId,
                    docketNo: (docketNo == 'undefined' || docketNo == '' || docketNo == null) ? "" : docketNo,
                    caption: (caption == 'undefined' || caption == '' || caption == null) ? "" : caption,
                    court: (court == 'undefined' || court == '' || court == null) ? "" : court,
                    iEmpId: localStorageService.get("userProfileData").EmployeeId,
                    relatedmatterId: (relatedmatterId == 'undefined' || relatedmatterId == '' || relatedmatterId == null) ? 0 : relatedmatterId,
                    assignedAuditor: (assignedAuditor == 'undefined' || assignedAuditor == '' || assignedAuditor == null) ? 0 : assignedAuditor,
                    claimSplitInd: (claimSplitInd == 'undefined' || claimSplitInd == '' || claimSplitInd == null) ? "" : claimSplitInd,
                    rl2ParentCr: $scope.rl2ParentCr,
                    OldMatterId: _matterId,
                    files: $scope.strFiles
                },
                dataType: "json",
                success: function (result) {
                    $scope.hideLoading = true;
                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }
                    showLssNotification('', "Matter Cloned Successfully!!", 'success');
                    window.location.href = returnFullUrl('/Matter/Matter/MatterInfo/' + result.Table[0].Column1 + ',' + _firmId);
                },
                error: function (result) {
                    // do error handling
                    $scope.hideLoading = true;
                    if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                        $scope.$apply();
                    }
                    showLssMessage("Clone Matter", result, "");
                }
            });
        };

        $scope.CancelClick = function () {
            $(".vwpanel").find(".vwpanel-close").trigger("click");
        }
        ///--------------------For duplicating documents-----------------------///

        $scope.ClnMatterGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Document Cloning Grid Export', 'ClnMatterGrid'));// load Report
        $scope.ClnMatterGridOptions.pageable.pageSize = 100;
        $scope.ClnMatterGridOptions.dataSource = new kendo.data.DataSource({
            transport: {
                //parameterMap: function (options, operation) {
                //    if (operation !== "read" && options.models) {
                //        return { models: kendo.stringify(options.models) };
                //    }
                //},
                read: function (options) {

                    $.ajax({
                        url: GetRootDocmanIDAPI,
                        dataType: "json",
                        data: {
                            envId: localStorageService.get("userProfileData").EnvId,
                            matterId: _matterId,
                            docmanName: "",
                            selectType: 2,
                            folderId: -2,
                            docmanId: 0,
                            version: 0,
                            keywords: "",
                            description: "",
                            author: "",
                            documentName: "",
                            flag: 1,
                            SortOrderField: "",
                            SortOrderVal: ""
                        },
                        async: true,
                        cache: false,
                        success: function (result) {
                            angular.forEach(result, function (val, key) {
                                val.isChecked = false;
                                val.UploadedDate = val.UploadedDate.replace(/  /g, " ");
                            });
                            options.success(result);
                        },
                        error: function (result) {
                            console.log(result);

                        }
                    });
                }

            },
            batch: true,
            pageSize: 100,
            schema: {
                model: {
                    fields: {
                        DocManID: { editable: false },
                        FileSize: { type: "string" },
                        Version: { type: "string" }
                        //DocType: { editable: false, visible: false, menu: false },
                        //FilesId: { editable: false, visible: false, menu: false },
                    }
                }
            }
        });

        $scope.ClnMatterGridOptions.dataBound = datalength;

        $scope.ClnMatterGridOptions.columns = [
             { headerTemplate: "<input type='checkbox' id='header-chb' class='k-checkbox header-checkbox'><label class='k-checkbox-label' for='header-chb'></label>", template: '<input type="checkbox" #= isChecked ? \'checked="checked"\' : "" # class="chkbx" />', width: "3.2%" },
            { field: "DocManID", title: $scope.Clone.lblDocmanID, hidden: true, menu: false },
            { field: "DocType", title: $scope.Clone.lblDocType, hidden: true, menu: false },
            { field: "DocumentName", title: $scope.Clone.lblDocName },
            { field: "FileName", title: $scope.Clone.lblFileName },
            { field: "Version", title: $scope.Clone.lblVersion },
            { field: "FileSize", title: $scope.Clone.lblFileSize },
            { field: "FilesId", title: $scope.Clone.lblFilesID, hidden: true, menu: false },
            { field: "UploadedBy", title: $scope.Clone.lblUploadedBy },
            { field: "UploadedDate", title: $scope.Clone.lblUploadedDate }
        ];

        //$scope.ClnMatterGridOptions.dataSource = $scope.ClnMatterDataSource;
        $scope.ClnMatterGridOptions.autoBind = true;

        function datalength(kendoEvent) {
            commonLssService.CheckGrid('LSS Clone Documents Grid Export', 'ClnMatterGrid');
            $('#header-chb').change(function (ev) {
                var checked = ev.target.checked;
                if (checked) {

                    var data = $("#ClnMatterGrid").data("kendoGrid").dataSource.data();
                    for (var idx = 0, length = data.length; idx < length; idx++) {
                        data[idx].isChecked = true;
                        data[idx].dirty = true;
                    }

                    $('.chkbx').each(function (idx, item) {
                        $(item).prop('checked', true);
                    });
                }
                else {

                    var data = $("#ClnMatterGrid").data("kendoGrid").dataSource.data();
                    for (var idx = 0, length = data.length; idx < length; idx++) {
                        data[idx].isChecked = false;
                        data[idx].dirty = true;
                    }

                    $('.chkbx').each(function (idx, item) {
                        $(item).prop('checked', false);
                    });
                }
            });

            $("#ClnMatterGrid .k-grid-content").on("change", "input.chkbx", function (e) {
                var grid = $("#ClnMatterGrid").data("kendoGrid");
                var checked = e.target.checked;
                dataItem = grid.dataItem($(e.target).closest("tr"));
                dataItem.dirty = true;

                if (checked) {
                    dataItem.isChecked = true;
                }
                else {
                    dataItem.isChecked = false;
                }

                var checkData = grid.dataSource.data();
                if (checkData.length > 0) {
                    var j = 0;
                    var count = 0;
                    for (j = 0; j < checkData.length; j++) {
                        if (checkData[j].isChecked) {
                            count++;
                        }
                    }
                    if (count == checkData.length) {
                        $('#header-chb').prop('checked', true);
                    }
                    else {
                        $('#header-chb').prop('checked', false);
                    }
                }
            });
        }
    });
}]);