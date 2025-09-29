lssMvcApp.controllerProvider.register("InvoiceSubmissionStatusCtrl", ['$scope', 'commonLssService', '$route', '$templateCache', function ($scope, commonLssService, $route, $templateCache) {
    updateTokens();

    commonLssService.setTitle("Invoice Submission Status");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmInvoiceSubmissionStatus) != 'undefined')
            confirmLeavePage(event, $scope.frmInvoiceSubmissionStatus.$dirty, commonLssService.getTarget())
    });

    // ======================== Global Variables ==========================
    var envId = localStorageService.get("userProfileData").EnvId;
    var employeeId = localStorageService.get("userProfileData").EmployeeId;

    var culture = localStorageService.get("userProfileData").CultureCd;
    if (culture == "fr-FR") {
        $("#TitleLbl").html("Statut de soumission de facture");
        $('#btnInv').prop('title', 'Facture d' + 'achat');
    }

    //$scope.Labels = GetScreenLocalizationLabels("InvoiceSubmissionStatus");
    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.Count = 0;
    var collapseTab;
    var selectedtab;
    var ismInvId = '0';
    var selectedTabName;
    $scope.IntakeInvoiceData = {};
    kendo.ui.progress($(document.body), true);

    var ReasonRejectedCode = [
        { key: 'SYN', value: $scope.Labels.incomplete },
        { key: 'PSE', value: $scope.Labels.validationerrors },
        { key: 'PCE', value: $scope.Labels.abrerrors },
        { key: 'WAM', value: $scope.Labels.waitingforapprovedmatter },
        { key: 'BLR', value: $scope.Labels.Loading },
        { key: 'BPR', value: $scope.Labels.billreview },
        { key: 'AMR', value: $scope.Labels.WaitingtoMove },
        { key: 'BGT', value: $scope.Labels.BudgetReview },
        { key: 'BMR', value: $scope.Labels.Moving },
        { key: 'BNA', value: $scope.Labels.InvoicesWaitingForApprovedBudget },
        { key: 'FMR', value: $scope.Labels.FailedMove },
        { key: 'OFF', value: $scope.Labels.offline },
        { key: 'RET', value: $scope.Labels.ReturnedtoLawFirm }];

    //=============================End=======================================
    $scope.DiversityUpdated = false;

    $.ajax({
        url: checkifdiversityupdatedAPI,
        async: false,
        data: {
            sEnvid: localStorageService.get("userProfileData").EnvId,
            sLawFirmId: localStorageService.get("userProfileData").CompanyId
        },
        dataType: "json",
        success: function (data) {
            if (data == 0) {
                $scope.DiversityUpdated = true
                showLssMessage("Diversity details need to be updated", "Your lawfirm has failed to update diversity details for all users in given time frame. Invoice Submission has been disabled. Please update diversity details for all users to enable Invoice Submission.");
            }
            else
                $scope.DiversityUpdated = false
        },
        error: function (e) {
        }
    });


    $scope.redirectToISM = function () {
        var profileData = localStorageService.get("userProfileData");
        var title = "";
        if (profileData.CultureCd == "en-US") {
            title = "Invoice Submission";
        } else if (profileData.CultureCd == "fr-FR") {
            title = "Soumission de facture";
        }
        localStorageService.add("isISMLaunch", true);
        var envData = getCurrentEnvData();
        var fullPath;

        //TODO: Set the values to request header, instead of querystring.
        if (ISMUrl.search("userId=") === -1 && ISMUrl.search("&envId=") === -1) //Just to make sure the querystring is added only once.
            fullPath = ISMUrl + "Account/LogOn/" + "?" + commonLssService.IsmUrlEncode("sessTimeout=" + envData.SessionTimeout + "&sessTimeoutWarning=" + envData.SessionTimeoutWarning + "&theme=" + profileData.CssThemesId);

        showISMInModalWindow($("#dialog"), title, fullPath, $(window).width() - 100 + "px", $(window).height() - 70 + "px", null, function (e) {
            this.destroy();
            localStorageService.add("isISMLaunch", false);
            var currentPageTemplate = $route.current.templateUrl;
            $templateCache.remove(currentPageTemplate);
            $route.reload();
            hideLoading();
        });
        kendo.ui.progress($("#dialog"), true);
    };

    $scope.launchInvoiceInISM = function (invoiceId) {
        if ($scope.DiversityUpdated) {
            showLssMessage("Diversity details need to be updated", "Your lawfirm has failed to update diversity details for all users in given time frame. Invoice Submission has been disabled. Please update diversity details for all users to enable Invoice Submission.");
        }
        else {
            var envData = getCurrentEnvData();
            var profileData = localStorageService.get("userProfileData");
            var title = "";
            if (profileData.CultureCd == "en-US") {
                title = "Invoice Submission";
            } else if (profileData.CultureCd == "fr-FR") {
                title = "Soumission de facture";
            }
            localStorageService.add("isISMLaunch", true);
            var fullPath;
            fullPath = ISMUrl + "Submission/Intake/Launch/" + invoiceId + "?" + commonLssService.IsmUrlEncode("sessTimeout=" + envData.SessionTimeout + "&sessTimeoutWarning=" + envData.SessionTimeoutWarning + "&theme=" + profileData.CssThemesId);
            showISMInModalWindow($("#dialog"), title, fullPath, $(window).width() - 100 + "px", $(window).height() - 70 + "px", null, function (e) {
                this.destroy();
                localStorageService.add("isISMLaunch", false);
                var currentPageTemplate = $route.current.templateUrl;
                $templateCache.remove(currentPageTemplate);
                $route.reload();
                hideLoading();
            });
            kendo.ui.progress($("#dialog"), true);
        }
    };

    $scope.ResubmitInvoiceInISM = function (invoiceId) {
        if ($scope.DiversityUpdated) {
            showLssMessage("Diversity details need to be updated", "Your lawfirm has failed to update diversity details for all users in given time frame. Invoice Submission has been disabled. Please update diversity details for all users to enable Invoice Submission.");
        }
        else {
            var envData = getCurrentEnvData();
            var profileData = localStorageService.get("userProfileData");
            var title = "";
            if (profileData.CultureCd == "en-US") {
                title = "Invoice Submission";
            } else if (profileData.CultureCd == "fr-FR") {
                title = "Soumission de facture";
            }
            localStorageService.add("isISMLaunch", true);
            var fullPath;
            fullPath = ISMUrl + "Submission/Upload/ResubmitReturnedInvoice/" + invoiceId + "?" + commonLssService.IsmUrlEncode("sessTimeout=" + envData.SessionTimeout + "&sessTimeoutWarning=" + envData.SessionTimeoutWarning + "&theme=" + profileData.CssThemesId);
            showISMInModalWindow($("#dialog"), title, fullPath, $(window).width() - 100 + "px", $(window).height() - 70 + "px", null, function (e) {
                this.destroy();
                localStorageService.add("isISMLaunch", false);
                var currentPageTemplate = $route.current.templateUrl;
                $templateCache.remove(currentPageTemplate);
                $route.reload();
                hideLoading();
            });
            kendo.ui.progress($("#dialog"), true);
        }
    };

    function showInModalWindow(ctrl, sTitle, sUrl, sWidth, sHeight, onActivate) {
        var kWindow = ctrl.kendoWindow({
            width: sWidth,
            height: sHeight,
            title: sTitle,
            content: sUrl,
            activate: onActivate,
            modal: true,
            close: function (e) {
                localStorageService.add("isISMLaunch", false);
                var currentPageTemplate = $route.current.templateUrl;
                $templateCache.remove(currentPageTemplate);
                $route.reload();
            },
            refresh: function () {
                kendo.ui.progress($("#dialog"), false);
            }
        }).data("kendoWindow");

        kWindow.center().open();

        return kWindow;
    }

    $scope.getRowCount = function (id) {
        if ($scope.Count === 1) {
            var grid = $("#" + id).data("kendoGrid");
            if (typeof grid !== 'undefined' && grid !== null) {
                var dataSource = grid.dataSource;
                var totalRecords = dataSource.total();
                return totalRecords;
            }
            else {
                return 0;
            }
        } else if ($scope.Count === 0) {
            grid = $("#" + id).data("kendoGrid");
            if (typeof grid !== 'undefined' && grid !== null) {
                dataSource = grid.dataSource;
                totalRecords = dataSource.total();
                return totalRecords;
            }
            else {
                return 0;
            }
        }
    };

    $scope.Count = 1;
    $scope.panelBarOptions = {
        select: onSelect
    };

    function onSelect(e) {
        selectedtab = "ul" + (e.item.id);
        if (collapseTab !== selectedtab) {
            var data = "ulPnlSYN,ulPnlPSE,ulPnlPCE,ulPnlWAM,ulPnlBLR,ulPnlBPR,ulPnlAMR,ulPnlRET,ulPnlBGT,ulPnlBMR,ulPnlBNA,ulPnlFMR,ulPnlOFF";
            var dt = data.split(",");
            for (var i = 0; i <= 12; i++) {
                if (dt[i] !== selectedtab) {
                    $("#" + dt[i]).data("kendoPanelBar").collapse($("li", $("#" + dt[i]).data("kendoPanelBar").element), false);
                }
            }
        }
        var gridId = selectedtab.substring(5);
        $("#" + gridId).kendoTooltip({
            filter: ".k-grid-header th.k-header",
            content: function (e) {
                var target = e.target;
                return $(target).text();
            }
        });
        $("#" + gridId).kendoTooltip({
            filter: ".k-grid-content td.hasTooltip ",
            position: "right",
            content: function (e) {
                var dataItem = $("#" + gridId).data("kendoGrid").dataItem(e.target.closest("tr"));
                var content = "<div class='textLeftAlign'>Law Firm: " + dataItem.CompanyName + '<br/>';
                content = content + "Law Firm Office: " + dataItem.OfficeName + '<br/>';
                content = content + "Division: " + dataItem.DivisionName + '<br/>';
                content = content + "Division Office: " + dataItem.DivisionOfficeName + '<br/>';
                content = content + "Submitted By: " + dataItem.EmpName + "</div>";
                return content;
            }
        });
        collapseTab = selectedtab;
    }

    $scope.ReasonRejectedCode = ReasonRejectedCode;

    $.ajax({
        url: getInvoiceGridAPI,
        data: {
            EnvId: localStorageService.get("userProfileData").EnvId,
            CompanyId: localStorageService.get("userProfileData").CompanyId,
            OfficeId: localStorageService.get("userProfileData").OfficeId,
            EmpId: localStorageService.get("userProfileData").CompanyTypeCode == 'D' ? employeeId : 0
        },
        dataType: "json",
        async: false,
        cache: false,
        success: function (result) {
            $scope.IntakeInvoiceData = angular.toJson(result);
            $scope.IntakeInvoiceData = JSON.parse($scope.IntakeInvoiceData);
        }
    });

    $scope.IntakeInvoiceDataGrid = function (key) {
        if (key == "RET") {
            kendo.ui.progress($(document.body), false);
            var index, len, id2;

            for (index = 0, len = ReasonRejectedCode.length; index < len; ++index) {
                id2 = ReasonRejectedCode[index].key;
                var grid = $("#" + id2).data("kendoGrid");

                if (typeof grid !== 'undefined' && grid !== null) {
                    var dataSource = grid.dataSource;
                    var totalRecords = dataSource.total();
                    var pnlId = ('pnl' + id2);

                    if (totalRecords === 0) {
                        document.getElementById(pnlId).style.display = "none";
                    }

                    if (totalRecords > 0) {
                        document.getElementById(pnlId).style.display = "block";
                    }
                }
            }
        }
        var options = jQuery.extend({}, commonLssService.lssGridConfig('LSS Invoice Grid Export', key));
        options.pageable.refresh = false;
        options.dataSource = new kendo.data.DataSource({
            data: $scope.IntakeInvoiceData,
            filter: [{ field: "ReasonRejectedCd", operator: "eq", value: key }],
            pageSize: options.pageable.pageSize,
            schema: {
                model: {
                    fields: {
                        InvoiceAmount: { type: "number", format: "{0:n2}" },
                        SubmissionDateString: { type: "date" },
                        InvoiceDate: { type: "date" },
                        ControlLogId: { type: "number" }
                    }
                }
            }
        });
        options.filterMenuInit = filterMenuInit;
        options.columns = intakeInvoiceGridCoulmns(key);
        options.dataBound = intakeInvoiceGridDataBound(key);
        return options;
    };

    function intakeInvoiceGridDataBound(key) {
        setTimeout(function () {
            commonLssService.CheckGrid('LSS Invoice Grid Export', key);
        });
    };

    function intakeInvoiceGridCoulmns(key) {
        selectedTabName = key;
        var columns = [];
        columns[0] = {
            field: "InvoiceTextFileName",
            title: $scope.Labels.InvoiceFile,
            width: "5%"
        };
        columns[1] = {
            field: "CompanyName",
            title: $scope.Labels.CompanyName,
            width: "8%",
            attributes: { "class": "hasTooltip nowrap" }
        };
        columns[2] = {
            field: "OfficeName",
            title: $scope.Labels.OfficeName,
            width: "8%",
            attributes: { "class": "hasTooltip nowrap" }
        };
        columns[3] = {
            field: "DivisionName",
            title: $scope.Labels.InvSubGrdDiv,
            width: "8%",
            attributes: { "class": "hasTooltip nowrap" }
        };
        columns[4] = {
            field: "DivisionOfficeName",
            title: $scope.Labels.InvSubGrdDivOfc,
            width: "8%",
            attributes: { "class": "hasTooltip nowrap" }
        };
        columns[5] = {
            field: "SubmissionDateString",
            title: (key != "RET") ? $scope.Labels.SubmittedDate : "Returned Date",
            template: "#= (SubmissionDateString === null?' ':kendo.toString(kendo.parseDate(SubmissionDateString, 'yyyy-MM-dd'), 'MM/dd/yyyy'))#",
            width: "4%"
        };
        columns[6] = {
            field: "InvoiceDate",
            title: $scope.Labels.InvSubGrdInvDate,
            template: "#= (InvoiceDate === null?' ':kendo.toString(kendo.parseDate(InvoiceDate, 'yyyy-MM-dd'), 'MM/dd/yyyy'))#",
            width: "4%"
        };
        columns[7] = {
            field: "EmpName",
            title: $scope.Labels.SubmittedBy,
            width: "6%",
            attributes: { "class": "hasTooltip nowrap" }
        };
        columns[8] = {
            field: "InvoiceNumber",
            title: $scope.Labels.InvoiceNumber,
            minScreenWidth: tabletWidth,
            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" },
            width: "5%"
        };
        columns[9] = {
            field: "InvoiceAmount",
            title: $scope.Labels.Amount,
            minScreenWidth: tabletWidth,
            format: "{0:n2}",
            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" },
            width: "3%"
        };
        columns[10] = {
            field: "PreInvoiceId",
            title: $scope.Labels.PreInvoiceId,
            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" },
            width: "3%",
            hidden: true
        };
        columns[11] = {
            field: "ControlLogId",
            title: $scope.Labels.ControlLogId,
            width: "3%"
        };
        columns[12] = {
            field: "MatterId",
            title: $scope.Labels.grdHdrMatterId,//"Matter Id"
            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" },
            width: "3%"
        };
        columns[13] = {
            field: "ISMInvoiceID",
            title: $scope.Labels.grdHdrInvoiceId, //"Invoice Id"
            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" },
            width: "3%"
        };

        //if (key === "RET") {
        //    columns[14] = {
        //        field: "Notes",
        //        title: "Notes",  //Returned Notes added by Division
        //        template: '<a href=\"\\#\" ng-click = "ShowNotes(#=ISMInvoiceID#,#=ControlLogId#,#=PreInvoiceId#,#=OfficeId#,#=MatterId#, $event)">Notes</a>',
        //        attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" },
        //        width: "3%"
        //    };
        //}

        if (key === "BGT" || key === "BLR" || key === "RET" || key === "FMR") {
            columns[7] = {
                template: '<a href=\"\\#\" ng-click = "selectGridRow(#=ISMInvoiceID#,#=ControlLogId#,#=PreInvoiceId#,#=OfficeId#,#=MatterId#, $event)">Withdraw</a>',
                minScreenWidth: tabletWidth,
                width: "4%"
            }
        }
        if (key === "SYN" || key === "PSE" || key === "PCE" || key === "WAM" || key === "OFF" || key === "RET") {
            columns[0] = {
                field: "InvoiceTextFileName",
                title: $scope.Labels.InvoiceFile,
                template: '<a href=\"\\#\" ng-click = "onInvoiceSelection(#=ISMInvoiceID#,#=ControlLogId#,#=PreInvoiceId#,#=OfficeId#,#=MatterId#, $event)">#= InvoiceTextFileName #</a>',
                minScreenWidth: tabletWidth,
                width: "8%"
            }
        }
        return columns;
    };

    $scope.ShowNotes = function (ismInvoiceId, controllogId, preInvoiceId, OfficeId, MatterId, $event) {
        $event.preventDefault();
        $.ajax({
            url: GetReturnedReasonNotesAPI,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                employeeId: employeeId,
                preInvoiceId: preInvoiceId,
                controlLogId: controllogId,
                ismInvoiceId: ismInvoiceId
            },
            dataType: "json",
            async: false,
            success: function (result) {
                bootbox.dialog({
                    message: result,
                    title: "Notes",
                });
            },
            error: function (result) {
            }
        });
    };

    $scope.selectGridRow = function (ismInvoiceId, controllogId, preInvoiceId, OfficeId, MatterId, $event) {
        $event.preventDefault();
        bootbox.dialog({
            message: "Are you sure you want to withdraw this Invoice",
            title: "Withdraw Invoice",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        $.ajax({
                            url: WithDrawInvoiceAPI,
                            data: {
                                envId: localStorageService.get("userProfileData").EnvId,
                                employeeId: employeeId,
                                preInvoiceId: preInvoiceId,
                                controlLogId: controllogId,
                                ismInvoiceId: ismInvoiceId
                            },
                            dataType: "json",
                            async: false,
                            success: function (result) {
                                bootbox.dialog({
                                    message: "Invoice successfully withdrawn.",
                                    title: "Withdraw Invoice",
                                    buttons: {
                                        Ok: {
                                            label: "OK",
                                            callback: function () {
                                                $route.reload();
                                            }
                                        }
                                    }
                                });
                            },
                            error: function (result) {
                            }
                        });

                    }
                },
                No: {
                    label: "No",
                    callback: function () { }
                }
            }
        });

    };

    function HoverOnGrid(kendoEvent) {
        var gridRows = kendoEvent.sender._data.length;
        for (i = 0; i < gridRows; i++) {
            var ismId = kendoEvent.sender._data[i].ISMInvoiceID;

            if (ismId !== "") {
                $('div').addClass('Select');
                kendoEvent.sender.tbody[0].childNodes[i].className = "ng-scope";
                kendoEvent.sender.tbody[0].childNodes[i].bgColor = "#daecf8";
                if (kendoEvent.sender.tbody[0].childNodes[i + 1] !== undefined)
                    kendoEvent.sender.tbody[0].childNodes[i + 1].bgColor = "#daecf6";
            } else {
                $('div').removeClass('Select');
            }
        }
    }

    $scope.onInvoiceSelection = function (ismInvoiceId, controllogId, preInvoiceId, OfficeId, MatterId, $event) {
        $event.preventDefault();

        if (ismInvoiceId === 0) {
            bootbox.dialog({
                message: "This Invoice belongs to Base LSS Old Submission Module and not exists in ISM System. Please try other valid Invoice",
                title: "Warning",
                buttons: {
                    Yes: {
                        label: "OK",
                    }
                }
            });
        }
        else {
            var IsFirmInActive = "False";
            if (MatterId > 0) {
                $.ajax({
                    url: IsFirmActiveAPI,
                    data: {
                        envId: localStorageService.get("userProfileData").EnvId,
                        OfficeId: OfficeId
                    },
                    dataType: "json",
                    async: false,
                    success: function (result) {
                        IsFirmInActive = result;
                    },
                    error: function (result) {
                        var resr = result;
                    }
                });
            }

            if (IsFirmInActive == "True") {
                bootbox.dialog({
                    message: $scope.Labels.InActiveFirmMessage,
                    title: $scope.Labels.InActiveFirmMessageQuestion,
                    buttons: {
                        Yes: {
                            label: "Yes",
                            callback: function () {
                                $.ajax({
                                    url: WithDrawInvoiceAPI,
                                    data: {
                                        envId: localStorageService.get("userProfileData").EnvId,
                                        employeeId: employeeId,
                                        preInvoiceId: preInvoiceId,
                                        controlLogId: controllogId,
                                        ismInvoiceId: ismInvoiceId
                                    },
                                    dataType: "json",
                                    async: false,
                                    success: function (result) {
                                        var currentPageTemplate = $route.current.templateUrl;
                                        $templateCache.remove(currentPageTemplate);
                                        $route.reload();
                                    },
                                    error: function (result) {
                                    }
                                });

                            }
                        },
                        No: {
                            label: "No",
                            callback: function () { }
                        }
                    }
                });
            }
            else {
                selectedTabName = selectedtab.replace('ulpnl', '');

                if (ismInvoiceId === "") {
                    $('tr').removeClass('k-state-selected');
                }
                if (selectedTabName !== "FMR" && selectedTabName !== "AMR" && selectedTabName !== "BPR" && selectedTabName !== "BLR") {
                    if (ismInvoiceId !== "" && (ismInvId.search(ismInvoiceId) === -1)) {
                        if (selectedTabName === "RET") {
                            $scope.ResubmitInvoiceInISM(ismInvoiceId);
                        } else {
                            $scope.launchInvoiceInISM(ismInvoiceId);
                        }
                        ismInvId = ismInvId + ',' + ismInvoiceId + "'";
                    }
                }
            }
        }
    }

    function filterMenuInit(e) {
        e.container.on("click", "[type='reset']", function () {
            $scope.Count = 0;
        });
        $scope.Count = 0;
    }

    $scope.val;
    function onChange(arg) {
        $scope.val = this.dataItem(this.select()).InvoiceNumber;
    }

    $(".k-content").dblclick(function () {
    });
}]);